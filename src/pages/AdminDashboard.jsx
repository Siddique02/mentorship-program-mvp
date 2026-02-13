import { useEffect, useState } from "react";
import { db, auth } from "../firebase";
import {
  collection,
  query,
  where,
  getDocs,
  updateDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const ADMIN_EMAIL = "admin@gmail.com";

  useEffect(() => {
    const loadUsers = async () => {
      const user = auth.currentUser;
      if (!user) return;

      // 🔒 Admin check
      if (user.email !== ADMIN_EMAIL) {
        alert("Access Denied: Admin Only");
        return;
      }

      // Get only users who submitted final project
      const q = query(
        collection(db, "users"),
        where("finalSubmission", "==", true)
      );

      const snap = await getDocs(q);
      const data = snap.docs.map((docSnap) => ({
        uid: docSnap.id,
        ...docSnap.data(),
      }));

      setUsers(data);
      setLoading(false);
    };

    loadUsers();
  }, []);

  async function markCertified(u) {
    await updateDoc(doc(db, "users", u.uid), {
      certified: true,
      certificateIssuedAt: serverTimestamp(),
    });

    alert(`${u.name} is now Certified 🎉`);

    setUsers((prev) =>
      prev.map((x) =>
        x.uid === u.uid ? { ...x, certified: true } : x
      )
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 text-white pt-28 px-6">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="h-20 bg-slate-800 rounded-xl animate-pulse"></div>
          <div className="h-40 bg-slate-800 rounded-xl animate-pulse"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white pt-28 pb-10 px-6">
      <div className="max-w-5xl mx-auto space-y-6">

        {/* Header */}
        <h1 className="text-3xl font-bold">👨‍💻 Admin Dashboard</h1>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
            <p className="text-slate-400">Total Final Submissions</p>
            <p className="text-3xl font-bold">{users.length}</p>
          </div>

          <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
            <p className="text-slate-400">Certified Users</p>
            <p className="text-3xl font-bold text-green-400">
              {users.filter((u) => u.certified).length}
            </p>
          </div>

          <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
            <p className="text-slate-400">Pending Review</p>
            <p className="text-3xl font-bold text-yellow-400">
              {users.filter((u) => !u.certified).length}
            </p>
          </div>
        </div>

        {/* Users List */}
        <div className="space-y-4">
          {users.length === 0 && (
            <p className="text-slate-400">No final submissions yet.</p>
          )}

          {users.map((u) => (
            <div
              key={u.uid}
              className="bg-slate-800 p-5 rounded-xl border border-slate-700 flex flex-col sm:flex-row justify-between gap-4"
            >
              {/* User Info */}
              <div>
                <p className="text-lg font-semibold">{u.name}</p>
                <p className="text-slate-400">{u.email}</p>
                <p className="text-slate-400">Progress Day: {u.progressDay}</p>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-2 items-center">

                {/* View Final Submission */}
                <a
                  href={u.finalSubmissionURL}
                  target="_blank"
                  className="bg-indigo-600 px-4 py-2 rounded-lg hover:bg-indigo-700"
                >
                  View Project
                </a>

                {/* Certify Button */}
                {!u.certified && (
                  <button
                    className="bg-green-600 px-4 py-2 rounded-lg hover:bg-green-700 cursor-pointer"
                    onClick={() => markCertified(u)}
                  >
                    Mark Certified
                  </button>
                )}

                {/* Certified Badge */}
                {u.certified && (
                  <span className="text-green-400 font-semibold">
                    ✅ Certified
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
