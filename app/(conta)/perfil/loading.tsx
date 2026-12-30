import { AuthHeading } from "@/features/auth/components/auth-ui";

export default function ProfileLoading() {
  return (
    <div role="status">
      <span className="sr-only">Carregando perfil…</span>
      <div aria-hidden="true">
        <AuthHeading>Meu perfil</AuthHeading>
        <div className="mt-6 grid gap-4 motion-safe:animate-pulse compact:mt-4 compact:gap-3">
          <div className="flex items-center gap-3 border-b border-field pb-4 sm:gap-5 compact:pb-3">
            <div className="size-18 shrink-0 rounded-full bg-peach ring-4 ring-white sm:size-22" />
            <div className="flex-1 space-y-2">
              <div className="h-9 w-3/5 rounded-full bg-peach" />
              <div className="h-3 rounded-full bg-peach/60" />
              <div className="h-3 w-2/3 rounded-full bg-peach/60" />
            </div>
          </div>
          <div className="space-y-2">
            <div className="h-5 w-14 rounded-full bg-peach" />
            <div className="h-13 rounded-control bg-peach/50" />
          </div>
          <div className="h-5 w-2/3 rounded-full bg-peach/70" />
          <div className="space-y-2">
            <div className="h-5 w-24 rounded-full bg-peach" />
            <div className="h-25 rounded-control bg-peach/50" />
          </div>
          <div className="h-13 rounded-control bg-accent/25" />
          <div className="mx-auto h-5 w-32 rounded-full bg-peach" />
        </div>
      </div>
    </div>
  );
}
