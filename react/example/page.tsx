import { Pieces } from "./pieces"
import { LightBackground } from "@/components/ui/light-background"

// A server page: the pieces must not break when there is no browser yet.
export default function Page() {
  return (
    <main className="min-h-screen bg-[#050505] text-neutral-100">
      <Pieces />
      <LightBackground color="cobalt" className="grid h-[28rem] place-items-center pb-32 text-center">
        <h2 className="font-[family-name:var(--light-head)] text-5xl">Light behind a whole section</h2>
      </LightBackground>
    </main>
  )
}
