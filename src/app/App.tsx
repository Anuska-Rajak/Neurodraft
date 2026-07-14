import { Editor } from '../features/editor/components/Editor';

export default function App() {
  return (
    <div className="editor-container-main">
      <header className="mb-8 text-left select-none">
        <h1 
          className="text-[2.25rem] font-bold tracking-tight font-sans m-0 leading-tight"
          style={{ color: '#ffffff', textShadow: '0 2px 4px rgba(0,0,0,0.2)' }}
        >
          NeuroDraft
        </h1>
        <p 
          className="m-0 mt-2 text-[1.05rem] font-sans"
          style={{ color: '#e2e8f0', opacity: 0.95, textShadow: '0 1px 2px rgba(0,0,0,0.2)' }}
        >
          Your AI-augmented collaborative canvas.
        </p>
      </header>

      <main className="editor-card-frame">
        <Editor />
      </main>
    </div>
  );
}