class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, errorMessage: error?.message || String(error) };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="max-w-md mx-auto min-h-screen bg-white p-6 flex flex-col justify-center space-y-4 text-xs">
          <div className="text-base font-bold text-rose-600">画面表示エラーが発生しました</div>
          <div className="bg-rose-50 border border-rose-200 p-3 rounded-xl font-mono text-rose-900 break-all">
            {this.state.errorMessage}
          </div>
          <button
            onClick={() => window.location.reload()}
            className="w-full bg-slate-800 text-white py-3 rounded-xl font-bold"
          >
            再読み込みする
          </button>
          <button
            onClick={() => {
              if (confirm('保存データを初期化して復旧しますか？')) {
                localStorage.removeItem(STORAGE_KEY);
                window.location.reload();
              }
            }}
            className="w-full bg-stone-100 text-slate-700 py-2.5 rounded-xl font-bold"
          >
            保存データを初期化して復旧
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
