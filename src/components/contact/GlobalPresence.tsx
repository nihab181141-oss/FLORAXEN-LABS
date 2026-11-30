export default function GlobalPresence() {
  return (
    <section className="h-96 w-full bg-surface-secondary border-y border-border flex flex-col items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5" />
      <div className="relative z-10 text-center space-y-2">
        <h3 className="text-xl font-bold text-heading">Global Headquarters</h3>
        <p className="text-body max-w-sm mx-auto">
          We operate as a global remote-first company. Physical office locations will be announced here in the future.
        </p>
      </div>
    </section>
  );
}
