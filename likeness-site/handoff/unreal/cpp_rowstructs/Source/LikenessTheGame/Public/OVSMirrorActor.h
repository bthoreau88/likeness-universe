// OVSMirrorActor.h — the controllable mirror for LIKENESS : THE GAME.
//
// MECH_MIRROR_LAG_001. A real planar reflection can't contradict the player, so we render a
// controllable one: a mirror plane + USceneCaptureComponent2D -> RenderTarget, shown on the
// glass through a material. The capture is the player's camera REFLECTED across the mirror
// plane, so the room and Drya read as a true reflection — while UOVSMirrorLagComponent makes
// only Thoreau's proxy answer late (see that component; it sets the per-mesh capture flags).
//
// Performance (spec §6): SceneCapture is expensive. The capture only ticks when the player is
// near and facing the mirror, at a reduced frame cadence, into a low-res + grainy RT (which
// also fits the analog/VHS look on purpose). Optionally gated to STATE_02_MIRROR_LAG only.

#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "OVSMirrorActor.generated.h"

class UStaticMeshComponent;
class USceneCaptureComponent2D;
class UTextureRenderTarget2D;
class UMaterialInterface;
class UMaterialInstanceDynamic;

UCLASS()
class LIKENESSTHEGAME_API AOVSMirrorActor : public AActor
{
	GENERATED_BODY()

public:
	AOVSMirrorActor();

	// The flat "glass". The mirror's reflecting plane is this component's surface; the plane
	// normal is +X (forward) by default (MirrorNormalLocal).
	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "OVS|Mirror")
	UStaticMeshComponent* MirrorPlane = nullptr;

	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "OVS|Mirror")
	USceneCaptureComponent2D* Capture = nullptr;

	// Base material that samples the RenderTarget (MI_Mirror_RT). A dynamic instance is made at
	// runtime and the RT is bound to RTParamName, then applied to MirrorPlane's MaterialSlot.
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "OVS|Mirror")
	UMaterialInterface* MirrorMaterial = nullptr;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "OVS|Mirror")
	FName RTParamName = TEXT("RT");

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "OVS|Mirror")
	int32 MirrorMaterialSlot = 0;

	// If set in the Details panel it is used as-is; otherwise one is created at BeginPlay.
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "OVS|Mirror")
	UTextureRenderTarget2D* RenderTarget = nullptr;

	// Low res on purpose (cost + grain/VHS look).
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "OVS|Mirror|Perf", meta = (ClampMin = "64"))
	int32 RenderTargetResolution = 512;

	// Local-space mirror normal (surface facing). Default +X.
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "OVS|Mirror")
	FVector MirrorNormalLocal = FVector(1.f, 0.f, 0.f);

	// ---- Performance gating (spec §6) ----
	// Only capture within this distance of the player, in cm.
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "OVS|Mirror|Perf", meta = (ClampMin = "0"))
	float ActivationDistance = 450.f;

	// Only capture when the player is roughly in front of the glass (dot(normal, toPlayer) >= this).
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "OVS|Mirror|Perf")
	float FacingDotThreshold = 0.1f;

	// Capture every N frames (>=1). 2-3 is usually invisible at this resolution.
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "OVS|Mirror|Perf", meta = (ClampMin = "1"))
	int32 CaptureEveryNFrames = 2;

	// If true, the capture is disabled entirely unless the room is in STATE_02_MIRROR_LAG.
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "OVS|Mirror|Perf")
	bool bOnlyCaptureInMirrorLagState = false;

protected:
	virtual void BeginPlay() override;
	virtual void Tick(float DeltaSeconds) override;

private:
	UPROPERTY(Transient)
	UMaterialInstanceDynamic* MirrorMID = nullptr;

	int32 FrameCounter = 0;

	bool ShouldCaptureThisFrame() const;
	void PlaceCaptureAsReflection(const FVector& ViewLocation, const FRotator& ViewRotation);
};
