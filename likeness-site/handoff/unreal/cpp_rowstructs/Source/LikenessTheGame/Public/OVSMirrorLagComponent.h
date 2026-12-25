// OVSMirrorLagComponent.h — "the mirror answers late" for LIKENESS : THE GAME.
//
// MECH_MIRROR_LAG_001 (handoff/mechanics/MECH_MIRROR_LAG_SPEC.md). The brain behind the
// mirror: it records a SOURCE actor's transform into a ring buffer each tick and drives a
// REFLECTION PROXY from that buffer on a delay. "Answers late" == the ring buffer.
//
// HANDOFF VARIANT (START_HERE, 05 Dec 2026, p.2 step 03): in Room 14, DRYA stays live and
// in sync (her real reflection), while only THOREAU's reflection lags. So the SOURCE is the
// live Thoreau; the PROXY stands in for his reflection, co-located with him, visible ONLY to
// the mirror's SceneCapture. Drya and the room are captured live, unchanged.
//
// This is greybox-grade: it lags the proxy's TRANSFORM (the "turn answers late" read the
// handoff asks for) and locks gaze. Per-bone pose replay and the MH_Dark_Thoreau swap
// (stages 3-4) are staged as clearly marked extension points — they need assets that do not
// exist yet (ANIM_DarkThoreau_*, MH_Dark_Thoreau).
//
// Data-driven: all stage behaviour comes from DT_MirrorLag (see FMirrorLagRow). Gated by
// EOVSRoomState::STATE_02_MIRROR_LAG from UOVSRoomStateSubsystem — no hard-coded triggers.
// QC law: the double IS Thoreau — wrong only in timing/posture/gaze. No sting, no gore.

#pragma once

#include "CoreMinimal.h"
#include "Components/ActorComponent.h"
#include "Engine/DataTable.h"
#include "OVSRoomStateSubsystem.h"
#include "OVSMirrorLagComponent.generated.h"

class USkeletalMeshComponent;
class UPrimitiveComponent;

// DT_MirrorLag row. Key column (row name) = stage_id; it is NOT a property here (the importer
// consumes the first column as the Row Name — same contract as LikenessRows.h). All columns
// are FString to match the project's import convention; the component parses them at use.
//
// data/DT_MirrorLag.csv:
//   stage_id, lag_seconds, gaze_lock, pose_anim, proxy_mesh, audio_cue, room_state_required
USTRUCT(BlueprintType)
struct FMirrorLagRow : public FTableRowBase
{
	GENERATED_BODY()

	// Seconds the reflection trails the source (the lag). "0.25" == a beat late.
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "LIKENESS|MirrorLag")
	FString lag_seconds;

	// "true" -> the reflection keeps watching the player after they look away (gaze desync).
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "LIKENESS|MirrorLag")
	FString gaze_lock;

	// Authored contradiction clip for stage 3 (ANIM_DarkThoreau_*). Empty = none. (Extension.)
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "LIKENESS|MirrorLag")
	FString pose_anim;

	// Proxy skeletal mesh for the stage (MH_Thoreau for 0-3, MH_Dark_Thoreau for 4). (Extension.)
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "LIKENESS|MirrorLag")
	FString proxy_mesh;

	// Audio cue id ("Sound is the trespass alarm"). cue_mirror_low / cue_mirror_wrong. No sting.
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "LIKENESS|MirrorLag")
	FString audio_cue;

	// Room state that must be active for this stage (e.g. STATE_02_MIRROR_LAG).
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "LIKENESS|MirrorLag")
	FString room_state_required;
};

// Parsed, typed view of one stage (built from FMirrorLagRow at load).
USTRUCT(BlueprintType)
struct FOVSMirrorStage
{
	GENERATED_BODY()

	UPROPERTY(BlueprintReadOnly, Category = "OVS|MirrorLag")
	FName StageId = NAME_None;

	UPROPERTY(BlueprintReadOnly, Category = "OVS|MirrorLag")
	float LagSeconds = 0.f;

	UPROPERTY(BlueprintReadOnly, Category = "OVS|MirrorLag")
	bool bGazeLock = false;

	UPROPERTY(BlueprintReadOnly, Category = "OVS|MirrorLag")
	FName PoseAnim = NAME_None;

	UPROPERTY(BlueprintReadOnly, Category = "OVS|MirrorLag")
	FName AudioCue = NAME_None;

	UPROPERTY(BlueprintReadOnly, Category = "OVS|MirrorLag")
	EOVSRoomState RoomStateRequired = EOVSRoomState::STATE_00_NORMAL;
};

UCLASS(ClassGroup = (OVS), meta = (BlueprintSpawnableComponent))
class LIKENESSTHEGAME_API UOVSMirrorLagComponent : public UActorComponent
{
	GENERATED_BODY()

public:
	UOVSMirrorLagComponent();

	// ---- Data -----------------------------------------------------------------
	// DT_MirrorLag. Set in the Details panel. Behaviour changes by editing the table, no recompile.
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "OVS|MirrorLag|Data")
	UDataTable* MirrorLagTable = nullptr;

	// Stage used while STATE_02_MIRROR_LAG is active (the handoff test = micro-lag).
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "OVS|MirrorLag|Data")
	FName LagStageId = TEXT("STAGE_MICRO_LAG");

	// Stage used while the room is normal (an accurate mirror).
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "OVS|MirrorLag|Data")
	FName NormalStageId = TEXT("STATE_00_NORMAL");

	// ---- Who lags, and where the reflection shows -----------------------------
	// The live actor whose reflection lags (Thoreau). If null, found by SourceTag.
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "OVS|MirrorLag|Actors")
	AActor* SourceActor = nullptr;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "OVS|MirrorLag|Actors")
	FName SourceTag = TEXT("OVS_ReflectionSource");

	// The proxy that appears ONLY in the mirror, standing in for Thoreau's reflection.
	// Its mesh gets bVisibleInSceneCaptureOnly = true at BeginPlay. If null, found by ProxyTag.
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "OVS|MirrorLag|Actors")
	AActor* ReflectionProxyActor = nullptr;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "OVS|MirrorLag|Actors")
	FName ProxyTag = TEXT("OVS_ReflectionProxy");

	// ---- Buffer / gaze --------------------------------------------------------
	// Ring-buffer length. Must exceed the largest lag_seconds you will use.
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "OVS|MirrorLag|Tuning", meta = (ClampMin = "0.1"))
	float MaxBufferSeconds = 2.0f;

	// For gaze desync: the proxy yaws to keep facing the player camera (greybox stand-in for a
	// head-bone aim). Head-bone-level gaze is an extension point (see .cpp).
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "OVS|MirrorLag|Tuning")
	bool bGazeUsesActorYaw = true;

	// ---- API ------------------------------------------------------------------
	// Force the active stage (e.g. to walk stages 1->4 in a test). Empty = derive from room state.
	UFUNCTION(BlueprintCallable, Category = "OVS|MirrorLag")
	void SetActiveStage(FName StageId);

	// Clear the recorded buffer. Called on reset / state return so no stale pose replays.
	UFUNCTION(BlueprintCallable, Category = "OVS|MirrorLag")
	void ResetBuffer();

	UFUNCTION(BlueprintPure, Category = "OVS|MirrorLag")
	FName GetActiveStageId() const { return ActiveStage.StageId; }

protected:
	virtual void BeginPlay() override;
	virtual void EndPlay(const EEndPlayReason::Type EndPlayReason) override;
	virtual void TickComponent(float DeltaTime, ELevelTick TickType, FActorComponentTickFunction* ThisTick) override;

private:
	// One recorded sample of the source.
	struct FTimedPose
	{
		double Time = 0.0;
		FTransform Xf = FTransform::Identity;
	};

	TArray<FTimedPose> Buffer; // oldest -> newest
	FOVSMirrorStage ActiveStage;
	bool bStageForced = false;

	UPROPERTY(Transient)
	UOVSRoomStateSubsystem* RoomState = nullptr;

	// Mesh refs resolved at BeginPlay (for capture-visibility flags + gaze).
	TWeakObjectPtr<UPrimitiveComponent> SourceMesh;
	TWeakObjectPtr<USkeletalMeshComponent> ProxyMesh;

	void ResolveActors();
	void ApplyCaptureVisibility();
	bool ParseStage(FName StageId, FOVSMirrorStage& Out) const;
	void SelectStageForRoomState(EOVSRoomState State);
	void RecordSample(double Now);
	bool SampleAt(double When, FTransform& Out) const;
	void DriveProxy(double Now);

	UFUNCTION()
	void HandleRoomStateChanged(EOVSRoomState OldState, EOVSRoomState NewState);
};
