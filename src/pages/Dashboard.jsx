import { useEffect, useState } from "react";
import { auth, db } from "../firebase";
import {
  doc,
  getDoc,
  updateDoc,
  collection,
  addDoc,
  query,
  where,
  getDocs,
  serverTimestamp,
} from "firebase/firestore";
import PreviewCard from "../components/PreviewCard";
import { useNavigate } from "react-router-dom";
import jsPDF from "jspdf";

export default function Dashboard() {
  const [userData, setUserData] = useState(null);
  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submission, setSubmission] = useState(null);
  const [toast, setToast] = useState(false);
  const [file, setFile] = useState(null);
  const [prevSubmissions, setPrevSubmissions] = useState([]);

  const generateCertificate = () => {
    if (!userData) return;

    const pdf = new jsPDF("landscape");

    // Background
    pdf.setFillColor(240, 248, 255); // light blue background
    pdf.rect(0, 0, 297, 210, "F"); // full page fill

    // Border
    pdf.setDrawColor(50, 50, 50);
    pdf.setLineWidth(2);
    pdf.rect(5, 5, 287, 200); // border

    // Title
    pdf.setFontSize(30);
    pdf.setFont("helvetica", "bold");
    pdf.text("Certificate of Completion", 148, 70, { align: "center" });

    // User Name
    pdf.setFontSize(28);
    pdf.setFont("times", "bold");
    pdf.text(userData.name, 148, 110, { align: "center" });

    // Subtitle / Program
    pdf.setFontSize(18);
    pdf.setFont("helvetica", "normal");
    pdf.text(
      "has successfully completed the 21-Day Mentorship Program",
      148,
      140,
      { align: "center" }
    );

    // Footer
    pdf.setFontSize(12);
    pdf.text(`Issued: ${new Date().toDateString()}`, 20, 180);
    pdf.text(
      `Certificate ID: CERT-${auth.currentUser.uid.slice(-4)}`,
      260,
      180,
      { align: "right" }
    );

    // Save PDF
    pdf.save(`${userData.name}-certificate.pdf`);
  };


  const isCourseFinished = userData?.progressDay >= 21;
  const isCertified = userData?.certified;
  const CLOUDINARY_CLOUD_NAME = "dpxci9spg";
  const CLOUDINARY_UPLOAD_PRESET = "mentorship-program";
  const ADMIN_EMAIL = "admin@gmail.com";

  const navigate = useNavigate();

  useEffect(() => {
    const unsub = auth.onAuthStateChanged((user) => {
      if (!user) return;
      if (user.email === ADMIN_EMAIL) {
        navigate("/admin");
      }
    });

    return () => unsub();
  }, []);

  // Load user, lesson, and submission for current day
  const loadUserAndLesson = async () => {
    const user = auth.currentUser;
    if (!user) return;

    const userSnap = await getDoc(doc(db, "users", user.uid));
    if (!userSnap.exists()) return;

    const userInfo = userSnap.data();
    setUserData(userInfo);

    // Current lesson
    const lessonSnap = await getDoc(
      doc(db, "lessons", String(userInfo.progressDay)),
    );
    if (lessonSnap.exists()) setLesson(lessonSnap.data());

    // Check if user already submitted for this day
    const submissionsRef = collection(db, "submissions");
    const q = query(
      submissionsRef,
      where("userId", "==", user.uid),
      where("dayNumber", "==", userInfo.progressDay),
    );
    const subSnap = await getDocs(q);
    if (!subSnap.empty) {
      const sub = subSnap.docs[0].data();
      setSubmission(sub);
    } else {
      setSubmission(null);
    }

    setLoading(false);
  };

  useEffect(() => {
    loadUserAndLesson();
  }, []);

  // Upload file to Cloudinary
  const uploadToCloudinary = async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/upload`,
      {
        method: "POST",
        body: formData,
      },
    );

    const data = await res.json();
    return data.secure_url;
  };

  // Handle submission
  const handleSubmit = async () => {
    if (!file) return alert("Select a file first!");
    setSubmitting(true);

    try {
      const url = await uploadToCloudinary(file);

      // Store metadata in Firestore
      await addDoc(collection(db, "submissions"), {
        userId: auth.currentUser.uid,
        dayNumber: userData.progressDay,
        fileURL: url,
        timestamp: serverTimestamp(),
      });

      const lastDay = 21;
      const userRef = doc(db, "users", auth.currentUser.uid);
      const isLastDay = userData.progressDay === lastDay;
      await updateDoc(userRef, {
        progressDay: isLastDay
          ? userData.progressDay
          : userData.progressDay + 1,
        certified: userData.certified,
        finalSubmission: isLastDay ? true : false,
        finalSubmissionURL: isLastDay ? url : null,
      });

      await loadUserAndLesson();

      setFile(null);
      setSubmission(null);
      setToast(true);
      setTimeout(() => setToast(false), 3000);
    } catch (err) {
      console.error(err);
      alert("Upload failed!");
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    const fetchSubmissions = async () => {
      const user = auth.currentUser;
      if (!user) return;

      const submissionsRef = collection(db, "submissions");
      const q = query(submissionsRef, where("userId", "==", user.uid));
      const snap = await getDocs(q);

      const userSubs = snap.docs.map((doc) => doc.data());
      setPrevSubmissions(userSubs);
    };

    fetchSubmissions();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 text-white pt-28 px-6">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="h-20 bg-slate-800 rounded-xl animate-pulse"></div>
          <div className="h-40 bg-slate-800 rounded-xl animate-pulse"></div>
          <div className="h-60 bg-slate-800 rounded-xl animate-pulse"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white pt-28 pb-10 px-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Welcome Header */}
        <h1 className="text-3xl font-bold">Welcome, {userData.name} 👋</h1>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
            <p className="text-slate-400">Current Day</p>
            <p className="text-xl font-bold">
              {userData.certified
                ? "Completed!"
                : `Day ${userData.progressDay}`}
            </p>
          </div>

          <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
            <p className="text-slate-400">Program Length</p>
            <p className="text-xl font-semibold">21 Days</p>
          </div>

          <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
            <p className="text-slate-400">Status</p>
            <p
              className={`text-xl font-semibold ${userData.certified ? "text-green-400" : "text-yellow-400"}`}
            >
              {userData.certified ? "Certified" : "In Progress"}
            </p>
          </div>
        </div>

        {/* Lesson Card */}

        {!isCourseFinished ? (
          <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow">
            <h2 className="text-2xl font-bold mb-2">
              Day {userData.progressDay}: {lesson?.title}
            </h2>
            <p className="text-slate-300 whitespace-pre-line leading-relaxed">
              {lesson?.content}
            </p>
          </div>
        ) : (
          <div className="bg-green-700 p-8 rounded-2xl text-center text-white font-bold text-3xl shadow">
            🎉 Congratulations! You have completed the 21-day mentorship
            program! 🎉
            <span className="block mt-2 text-xl">
              Admin will provide you with a certificate!
            </span>
          </div>
        )}

        {isCertified && (
          <div className="bg-slate-800 p-6 rounded-2xl border border-green-600 shadow space-y-3">
            <h2 className="text-2xl font-bold text-green-400">
              🎓 Certificate Ready
            </h2>
            <p>You are officially certified in the Mentorship Program.</p>

            <button
              onClick={generateCertificate}
              disabled={!userData}
              className="bg-green-600 px-4 py-2 rounded-lg hover:bg-green-700 cursor-pointer"
            >
              Download Certificate
            </button>
          </div>
        )}

        {/* Submission Card */}
        {!isCourseFinished && (
          <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow space-y-4">
            <h2 className="text-2xl font-bold">
              📸 Practice the lesson above & Upload Proof
            </h2>
            <p className="text-slate-300">
              Upload a photo or short video showing your work. Submitting
              unlocks the next day’s lesson!
            </p>

            {submission ? (
              <div>
                <p className="text-green-400 font-medium mb-2">
                  ✅ Submission received
                </p>
                {submission.fileURL.endsWith(".mp4") ? (
                  <video
                    src={submission.fileURL}
                    controls
                    className="w-72 rounded-lg"
                  />
                ) : (
                  <img
                    src={submission.fileURL}
                    alt="Submission"
                    className="w-40 rounded-lg"
                  />
                )}
              </div>
            ) : (
              <div className="space-y-2 space-x-4">
                <label className="cursor-pointer px-5 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg font-medium inline-block">
                  {file ? file.name : "Choose File"}
                  <input
                    key={file ? file.name : "empty"}
                    type="file"
                    onChange={(e) => setFile(e.target.files[0])}
                    accept="image/*,video/*"
                    className="hidden"
                  />
                </label>

                <button
                  onClick={handleSubmit}
                  disabled={submitting || !file}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg font-medium transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? "Uploading..." : "Submit"}
                </button>
              </div>
            )}
          </div>
        )}

        <div className="text-center text-white mt-10 text-3xl">
          <h1>Preview of Previous Submissions</h1>
        </div>
        <PreviewCard submissions={prevSubmissions} />
      </div>

      {/* ----------------------- TOAST ----------------------- */}
      <div
        className={`fixed bottom-5 left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-6 py-3 rounded-xl shadow-lg transition-all duration-300 ${
          toast ? "translate-y-0 opacity-100" : "translate-y-20 opacity-0"
        }`}
      >
        ✅ Submission received!
      </div>
    </div>
  );
}
