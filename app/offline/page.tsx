export const metadata = {
  title: "Офлайн",
};

export default function OfflinePage() {
  return (
    <main className="shell justify-center">
      <section className="panel p-6">
        <h1 className="text-2xl font-semibold tracking-tight">Нет сети</h1>
        <p className="mt-3 text-sm leading-6 text-[color:var(--color-muted)]">
          Приложение откроется из кэша, а последние сохраненные данные останутся
          доступны на устройстве.
        </p>
      </section>
    </main>
  );
}
