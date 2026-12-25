// OVSMirrorLagComponent.cpp — MECH_MIRROR_LAG_001
#include "OVSMirrorLagComponent.h"
#include "GameFramework/Actor.h"
#include "Components/PrimitiveComponent.h"
#include "Components/SkeletalMeshComponent.h"
#include "Kismet/GameplayStatics.h"
#include "Camera/PlayerCameraManager.h"
#include "Engine/World.h"

UOVSMirrorLagComponent::UOVSMirrorLagComponent()
{
	PrimaryComponentTick.bCanEverTick = true;
	// Record/drive after the source's own movement has updated this frame.
	PrimaryComponentTick.TickGroup = TG_PostUpdateWork;
}

void UOVSMirrorLagComponent::BeginPlay()
{
	Super::BeginPlay();

	ResolveActors();
	ApplyCaptureVisibility();

	RoomState = UOVSRoomStateSubsystem::Get(this);
	if (RoomState)
	{
		RoomState->OnRoomStateChanged.AddDynamic(this, &UOVSMirrorLagComponent::HandleRoomStateChanged);
		SelectStageForRoomState(RoomState->GetRoomState());
	}
	else
	{
		UE_LOG(LogTemp, Warning, TEXT("OVSMirrorLag: no RoomStateSubsystem; defaulting to normal (0 lag)."));
		ParseStage(NormalStageId, ActiveStage);
	}
}

void UOVSMirrorLagComponent::EndPlay(const EEndPlayReason::Type EndPlayReason)
{
	if (RoomState)
	{
		RoomState->OnRoomStateChanged.RemoveDynamic(this, &UOVSMirrorLagComponent::HandleRoomStateChanged);
	}
	Super::EndPlay(EndPlayReason);
}

void UOVSMirrorLagComponent::ResolveActors()
{
	if (!SourceActor && SourceTag != NAME_None)
	{
		TArray<AActor*> Found;
		UGameplayStatics::GetAllActorsWithTag(this, SourceTag, Found);
		if (Found.Num() > 0) { SourceActor = Found[0]; }
	}
	if (!ReflectionProxyActor && ProxyTag != NAME_None)
	{
		TArray<AActor*> Found;
		UGameplayStatics::GetAllActorsWithTag(this, ProxyTag, Found);
		if (Found.Num() > 0) { ReflectionProxyActor = Found[0]; }
	}

	if (SourceActor)
	{
		SourceMesh = SourceActor->FindComponentByClass<UPrimitiveComponent>();
	}
	if (ReflectionProxyActor)
	{
		ProxyMesh = ReflectionProxyActor->FindComponentByClass<USkeletalMeshComponent>();
	}

	if (!SourceActor || !ReflectionProxyActor)
	{
		UE_LOG(LogTemp, Warning,
			TEXT("OVSMirrorLag: SourceActor=%s ProxyActor=%s — set refs or tags (%s / %s)."),
			*GetNameSafe(SourceActor), *GetNameSafe(ReflectionProxyActor),
			*SourceTag.ToString(), *ProxyTag.ToString());
	}
}

void UOVSMirrorLagComponent::ApplyCaptureVisibility()
{
	// The real Thoreau must NOT appear in the mirror; the proxy must appear ONLY in the mirror.
	// Drya and the room are untouched, so their real reflections stay accurate.
	if (SourceMesh.IsValid())
	{
		SourceMesh->bHiddenInSceneCapture = true; // excluded from the mirror's SceneCapture
		SourceMesh->MarkRenderStateDirty();
	}
	if (ProxyMesh.IsValid())
	{
		ProxyMesh->bVisibleInSceneCaptureOnly = true; // seen only by the mirror, never in main view
		ProxyMesh->MarkRenderStateDirty();
	}
}

bool UOVSMirrorLagComponent::ParseStage(FName StageId, FOVSMirrorStage& Out) const
{
	Out = FOVSMirrorStage();
	Out.StageId = StageId;
	if (!MirrorLagTable || StageId == NAME_None)
	{
		return false;
	}

	const FMirrorLagRow* Row = MirrorLagTable->FindRow<FMirrorLagRow>(StageId, TEXT("OVSMirrorLag"), false);
	if (!Row)
	{
		UE_LOG(LogTemp, Warning, TEXT("OVSMirrorLag: no DT_MirrorLag row '%s'."), *StageId.ToString());
		return false;
	}

	Out.LagSeconds = FCString::Atof(*Row->lag_seconds);
	Out.bGazeLock = Row->gaze_lock.ToBool();
	Out.PoseAnim = Row->pose_anim.IsEmpty() ? NAME_None : FName(*Row->pose_anim);
	Out.AudioCue = Row->audio_cue.IsEmpty() ? NAME_None : FName(*Row->audio_cue);

	const FString State = Row->room_state_required.TrimStartAndEnd();
	if (const UEnum* EnumPtr = StaticEnum<EOVSRoomState>())
	{
		const int64 Val = EnumPtr->GetValueByNameString(State);
		if (Val != INDEX_NONE)
		{
			Out.RoomStateRequired = static_cast<EOVSRoomState>(Val);
		}
	}
	return true;
}

void UOVSMirrorLagComponent::SelectStageForRoomState(EOVSRoomState State)
{
	if (bStageForced)
	{
		return; // a manual SetActiveStage() wins until the room returns to normal
	}
	const FName Target = (State == EOVSRoomState::STATE_02_MIRROR_LAG) ? LagStageId : NormalStageId;
	ParseStage(Target, ActiveStage);
}

void UOVSMirrorLagComponent::HandleRoomStateChanged(EOVSRoomState OldState, EOVSRoomState NewState)
{
	// Returning to normal is a reset: clear stored poses so nothing stale replays (handoff p.2 step 03).
	if (NewState == EOVSRoomState::STATE_00_NORMAL)
	{
		bStageForced = false;
		ResetBuffer();
	}
	SelectStageForRoomState(NewState);
}

void UOVSMirrorLagComponent::SetActiveStage(FName StageId)
{
	if (StageId == NAME_None)
	{
		bStageForced = false;
		if (RoomState) { SelectStageForRoomState(RoomState->GetRoomState()); }
		return;
	}
	bStageForced = ParseStage(StageId, ActiveStage);
}

void UOVSMirrorLagComponent::ResetBuffer()
{
	Buffer.Reset();
}

void UOVSMirrorLagComponent::RecordSample(double Now)
{
	if (!SourceActor)
	{
		return;
	}
	Buffer.Add({ Now, SourceActor->GetActorTransform() });

	// Trim anything older than the buffer window (keep one extra for interpolation).
	const double Cutoff = Now - MaxBufferSeconds;
	int32 KeepFrom = 0;
	while (KeepFrom + 1 < Buffer.Num() && Buffer[KeepFrom + 1].Time < Cutoff)
	{
		++KeepFrom;
	}
	if (KeepFrom > 0)
	{
		Buffer.RemoveAt(0, KeepFrom, EAllowShrinking::No);
	}
}

bool UOVSMirrorLagComponent::SampleAt(double When, FTransform& Out) const
{
	if (Buffer.Num() == 0)
	{
		return false;
	}
	if (When <= Buffer[0].Time)
	{
		Out = Buffer[0].Xf;
		return true;
	}
	if (When >= Buffer.Last().Time)
	{
		Out = Buffer.Last().Xf;
		return true;
	}
	for (int32 i = 0; i + 1 < Buffer.Num(); ++i)
	{
		if (When >= Buffer[i].Time && When <= Buffer[i + 1].Time)
		{
			const double Span = Buffer[i + 1].Time - Buffer[i].Time;
			const float Alpha = (Span > KINDA_SMALL_NUMBER) ? (float)((When - Buffer[i].Time) / Span) : 0.f;
			Out.Blend(Buffer[i].Xf, Buffer[i + 1].Xf, Alpha);
			return true;
		}
	}
	Out = Buffer.Last().Xf;
	return true;
}

void UOVSMirrorLagComponent::DriveProxy(double Now)
{
	if (!ReflectionProxyActor || !SourceActor)
	{
		return;
	}

	// Stage 0 / normal: the proxy mirrors the source exactly (an accurate reflection).
	if (ActiveStage.LagSeconds <= KINDA_SMALL_NUMBER && !ActiveStage.bGazeLock)
	{
		ReflectionProxyActor->SetActorTransform(SourceActor->GetActorTransform());
		return;
	}

	// Stage 1: replay the source transform LagSeconds in the past — the turn answers late.
	FTransform Sampled;
	if (!SampleAt(Now - ActiveStage.LagSeconds, Sampled))
	{
		Sampled = SourceActor->GetActorTransform();
	}

	// Stage 2 (gaze desync): keep facing the player even after the lag would look away.
	if (ActiveStage.bGazeLock && bGazeUsesActorYaw)
	{
		if (const APlayerCameraManager* PCM = UGameplayStatics::GetPlayerCameraManager(this, 0))
		{
			const FVector ToPlayer = (PCM->GetCameraLocation() - Sampled.GetLocation());
			if (!ToPlayer.IsNearlyZero())
			{
				FRotator Face = ToPlayer.Rotation();
				Face.Pitch = 0.f;
				Face.Roll = 0.f;
				Sampled.SetRotation(Face.Quaternion());
			}
		}
	}

	ReflectionProxyActor->SetActorTransform(Sampled);

	// --- Extension points (need assets that don't exist yet) -----------------------------
	// Stage 3 (pose contradiction): play ActiveStage.PoseAnim (ANIM_DarkThoreau_*) on the proxy
	//   skeletal mesh instead of replaying — authored "wrong" hold. Requires the clip asset.
	// Stage 4 (presence): swap ProxyMesh->SetSkeletalMesh(MH_Dark_Thoreau) and hold stillness.
	// Audio: fire ActiveStage.AudioCue (cue_mirror_low / cue_mirror_wrong) on first divergence
	//   via the audio system — a low wrong-room tone, never a jump-scare sting.
	// Full fidelity: record/replay per-bone component-space pose (ring buffer of bone transforms
	//   -> UPoseableMeshComponent), so a blink/word also answers late, not only the turn.
}

void UOVSMirrorLagComponent::TickComponent(float DeltaTime, ELevelTick TickType, FActorComponentTickFunction* ThisTick)
{
	Super::TickComponent(DeltaTime, TickType, ThisTick);

	const UWorld* World = GetWorld();
	if (!World)
	{
		return;
	}
	const double Now = World->GetTimeSeconds();

	RecordSample(Now);
	DriveProxy(Now);
}
