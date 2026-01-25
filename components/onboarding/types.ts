export type OnboardingRole = "community" | "organization" | "developer";

export type OnboardingFormState = {
  role: OnboardingRole | null;
  orgName: string;
  orgScale: string;
  orgAddress: string;
  orgZip: string;
  orgLat: number | null;
  orgLng: number | null;
  orgDescription: string;
  communityAddress: string;
  communityZip: string;
  communityLat: number | null;
  communityLng: number | null;
  communityInterests: string[];
  devCompanyName: string;
  devCompanyUrl: string;
  devDescription: string;
  devHqAddress: string;
  devHqZip: string;
  devHqLat: number | null;
  devHqLng: number | null;
};
