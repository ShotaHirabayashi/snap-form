import Link from "next/link";

const features = [
  {
    icon: "🚀",
    title: "30秒で作成",
    description: "テンプレートから選ぶだけ。ログインも登録も不要。",
  },
  {
    icon: "🔗",
    title: "URLで共有",
    description: "作成したフォームはURLをコピーして即座に共有可能。",
  },
  {
    icon: "📊",
    title: "リアルタイム集計",
    description: "回答はリアルタイムで集計。CSVエクスポートも対応。",
  },
];

const templatePreviews = [
  { key: "survey", name: "アンケート", icon: "📋", description: "汎用的なアンケートテンプレート" },
  { key: "rsvp", name: "出欠確認", icon: "🗓️", description: "イベントの出欠を確認" },
  { key: "poll", name: "投票", icon: "🗳️", description: "シンプルな投票フォーム" },
  { key: "satisfaction", name: "満足度調査", icon: "⭐", description: "サービスの満足度を調査" },
];

export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-white">
        <div className="max-w-4xl mx-auto px-4 py-20 text-center">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4 tracking-tight">
            30秒でフォームを作成
          </h1>
          <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
            ログイン不要の即席フォームビルダー。
            アンケート・出欠確認・投票フォームを作成してURLで共有。回答をリアルタイム集計・CSV出力。
          </p>
          <Link
            href="/create"
            className="inline-block bg-blue-600 text-white text-lg px-8 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-sm"
          >
            無料でフォームを作成
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-4xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((f) => (
            <div key={f.title} className="text-center">
              <div className="text-4xl mb-3">{f.icon}</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{f.title}</h3>
              <p className="text-sm text-gray-600">{f.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Templates */}
      <section className="bg-white">
        <div className="max-w-4xl mx-auto px-4 py-16">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">
            テンプレートから始める
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {templatePreviews.map((t) => (
              <Link
                key={t.key}
                href={`/create?template=${t.key}`}
                className="border border-gray-200 rounded-lg p-4 hover:border-blue-400 hover:shadow-sm transition-all text-center group"
              >
                <div className="text-3xl mb-2">{t.icon}</div>
                <div className="font-medium text-gray-900 group-hover:text-blue-600 mb-1">{t.name}</div>
                <div className="text-xs text-gray-500">{t.description}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white">
        <div className="max-w-4xl mx-auto px-4 py-8 text-center text-sm text-gray-500">
          Powered by SnapForm
        </div>
      </footer>
    </div>
  );
}
