// OVSMirrorActor.cpp — MECH_MIRROR_LAG_001
#include "OVSMirrorActor.h"
#include "Components/StaticMeshComponent.h"
#include "Components/SceneCaptureComponent2D.h"
#include "Engine/TextureRenderTarget2D.h"
#include "Materials/MaterialInterface.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "Kismet/GameplayStatics.h"
#include "Camera/PlayerCameraManager.h"
#include "OVSRoomStateSubsystem.h"
#include "Engine/World.h"

AOVSMirrorActor::AOVSMirrorActor()
{
	PrimaryActorTick.bCanEverTick = true;

	MirrorPlane = CreateDefaultSubobject<UStaticMeshComponent>(TEXT("MirrorPlane"));
	SetRootComponent(MirrorPlane);

	Capture = CreateDefaultSubobject<USceneCaptureComponent2D>(TEXT("Capture"));
	Capture->SetupAttachment(MirrorPlane);
	// We drive the capture ourselves (reflected player camera, gated cadence).
	Capture->bCaptureEveryFrame = false;
	Capture->bCaptureOnMovement = false;
	// Render everything (room + Drya live); per-mesh flags on the component handle the swap.
	Capture->PrimitiveRenderMode = ESceneCapturePrimitiveRenderMode::PRM_RenderScenePrimitives;
	// Clip at the mirror plane so the capture can't see through the wall behind it.
	Capture->bEnableClipPlane = true;
}

void AOVSMirrorActor::BeginPlay()
{
	Super::BeginPlay();

	if (!RenderTarget)
	{
		RenderTarget = NewObject<UTextureRenderTarget2D>(this, TEXT("MirrorRT"));
		RenderTarget->ClearColor = FLinearColor::Black;
		RenderTarget->bAutoGenerateMips = false;
		const int32 Res = FMath::Max(64, RenderTargetResolution);
		RenderTarget->InitCustomFormat(Res, Res, EPixelFormat::PF_B8G8R8A8, /*bInForceLinearGamma=*/false);
		RenderTarget->UpdateResourceImmediate(true);
	}
	Capture->TextureTarget = RenderTarget;

	if (MirrorMaterial && MirrorPlane)
	{
		MirrorMID = UMaterialInstanceDynamic::Create(MirrorMaterial, this);
		if (MirrorMID)
		{
			MirrorMID->SetTextureParameterValue(RTParamName, RenderTarget);
			MirrorPlane->SetMaterial(MirrorMaterialSlot, MirrorMID);
		}
	}
	else
	{
		UE_LOG(LogTemp, Warning, TEXT("OVSMirrorActor: no MirrorMaterial set — assign MI_Mirror_RT."));
	}
}

bool AOVSMirrorActor::ShouldCaptureThisFrame() const
{
	if (bOnlyCaptureInMirrorLagState)
	{
		const UOVSRoomStateSubsystem* RS = UOVSRoomStateSubsystem::Get(this);
		if (!RS || RS->GetRoomState() != EOVSRoomState::STATE_02_MIRROR_LAG)
		{
			return false;
		}
	}

	const APlayerCameraManager* PCM = UGameplayStatics::GetPlayerCameraManager(this, 0);
	if (!PCM)
	{
		return false;
	}

	const FVector MirrorLoc = GetActorLocation();
	const FVector ToPlayer = PCM->GetCameraLocation() - MirrorLoc;
	if (ToPlayer.SizeSquared() > FMath::Square(ActivationDistance))
	{
		return false;
	}

	const FVector Normal = GetActorTransform().TransformVectorNoScale(MirrorNormalLocal).GetSafeNormal();
	if (FVector::DotProduct(Normal, ToPlayer.GetSafeNormal()) < FacingDotThreshold)
	{
		return false; // player is behind / off to the side of the glass
	}
	return true;
}

void AOVSMirrorActor::PlaceCaptureAsReflection(const FVector& ViewLocation, const FRotator& ViewRotation)
{
	const FVector MirrorLoc = GetActorLocation();
	const FVector N = GetActorTransform().TransformVectorNoScale(MirrorNormalLocal).GetSafeNormal();

	// Reflect a point across the mirror plane (MirrorLoc, N).
	auto ReflectPoint = [&](const FVector& P) -> FVector
	{
		const float D = FVector::DotProduct(P - MirrorLoc, N);
		return P - 2.f * D * N;
	};
	// Reflect a direction across the plane normal.
	auto ReflectDir = [&](const FVector& V) -> FVector
	{
		return V - 2.f * FVector::DotProduct(V, N) * N;
	};

	const FVector NewLoc = ReflectPoint(ViewLocation);
	const FVector Fwd = ReflectDir(ViewRotation.Vector());
	const FVector Up = ReflectDir(FRotationMatrix(ViewRotation).GetScaledAxis(EAxis::Z));
	const FRotator NewRot = FRotationMatrix::MakeFromXZ(Fwd, Up).Rotator();

	Capture->SetWorldLocationAndRotation(NewLoc, NewRot);

	// Clip at the mirror plane (FOV is set from the player in Tick before the capture).
	Capture->ClipPlaneBase = MirrorLoc;
	Capture->ClipPlaneNormal = N;
}

void AOVSMirrorActor::Tick(float DeltaSeconds)
{
	Super::Tick(DeltaSeconds);

	if (CaptureEveryNFrames > 1)
	{
		if ((FrameCounter++ % CaptureEveryNFrames) != 0)
		{
			return;
		}
	}

	if (!Capture || !RenderTarget || !ShouldCaptureThisFrame())
	{
		return;
	}

	const APlayerCameraManager* PCM = UGameplayStatics::GetPlayerCameraManager(this, 0);
	if (!PCM)
	{
		return;
	}

	Capture->FOVAngle = PCM->GetFOVAngle();
	PlaceCaptureAsReflection(PCM->GetCameraLocation(), PCM->GetCameraRotation());
	Capture->CaptureScene();
}
