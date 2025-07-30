import { Excalidraw } from "@excalidraw/excalidraw";

export default function Whiteboard() {
  return (
    <div className="flex-grow bg-white rounded-lg p-4 flex flex-col items-center justify-center">
      <h3 className="text-2xl font-bold text-gray-800 mb-4">화이트보드</h3>
      <div className="w-full max-w-4xl h-[70vh] rounded shadow overflow-hidden border border-gray-200">
        <Excalidraw
          theme="light"
          UIOptions={{
            canvasActions: {
              loadScene: false,
              saveToActiveFile: false,
              export: false,
              saveAsImage: true,
            },
          }}
        />
      </div>
    </div>
  );
}
