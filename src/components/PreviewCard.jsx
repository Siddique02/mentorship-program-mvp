import { useState } from "react";

export default function PreviewCard({ submissions }) {
  const [openFile, setOpenFile] = useState(null);

  // Helper to format Firestore or JS timestamps
  const formatDate = (timestamp) => {
    if (!timestamp) return "";
    // Firestore timestamp object
    if (timestamp.seconds) return new Date(timestamp.seconds * 1000).toLocaleDateString();
    // JS number timestamp
    return new Date(timestamp).toLocaleDateString();
  };

  return (
    <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow space-y-4">
      <h2 className="text-2xl font-bold">📁 Your Previous Submissions</h2>

      {submissions.length === 0 ? (
        <p className="text-slate-400">No submissions yet.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {submissions.map((sub, i) => (
            <div
              key={i}
              className="rounded-lg overflow-hidden border border-slate-700 cursor-pointer hover:scale-105 transform transition duration-200"
              onClick={() =>
                setOpenFile({
                  fileURL: sub.fileURL,
                  type: sub.fileURL.endsWith(".mp4") ? "video" : "image",
                })
              }
            >
              {sub.fileURL.endsWith(".mp4") ? (
                <video
                  src={sub.fileURL}
                  className="w-full h-32 object-cover rounded-lg"
                  muted
                  loop
                />
              ) : (
                <img
                  src={sub.fileURL}
                  alt={`Submission ${i + 1}`}
                  className="w-full h-32 object-cover rounded-lg"
                />
              )}
              <p className="text-xs text-slate-400 text-center mt-1">
                Day {sub.dayNumber} • {formatDate(sub.timestamp)}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {openFile && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="relative bg-slate-900 rounded-xl shadow-lg max-w-3xl w-full p-6">
            {/* Close Button */}
            <button
              className="absolute top-4 right-4 text-white text-lg cursor-pointer hover:text-red-500 transition px-2"
              onClick={() => setOpenFile(null)}
            >
              ✕
            </button>

            {/* Media */}
            {openFile.type === "video" ? (
              <video
                src={openFile.fileURL}
                controls
                className="w-full max-w-[calc(100%-1.5rem)] max-h-[70vh] rounded-lg"
              />
            ) : (
              <img
                src={openFile.fileURL}
                alt="Preview"
                className="w-full max-h-[70vh] rounded-lg object-contain"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
