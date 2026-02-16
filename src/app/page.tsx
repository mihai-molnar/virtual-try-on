"use client";

import { useState, useRef } from "react";

type Status = "idle" | "uploading" | "generating" | "done" | "error";

export default function Home() {
  const [personPreview, setPersonPreview] = useState<string | null>(null);
  const [garmentPreview, setGarmentPreview] = useState<string | null>(null);
  const [category, setCategory] = useState("upper_body");
  const [garmentDescription, setGarmentDescription] = useState("");
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  const personInputRef = useRef<HTMLInputElement>(null);
  const garmentInputRef = useRef<HTMLInputElement>(null);
  const personFileRef = useRef<File | null>(null);
  const garmentFileRef = useRef<File | null>(null);

  function handleFileSelect(
    e: React.ChangeEvent<HTMLInputElement>,
    setPreview: (url: string | null) => void,
    fileRef: React.MutableRefObject<File | null>
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    fileRef.current = file;
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result as string);
    reader.readAsDataURL(file);
  }

  async function handleGenerate() {
    if (!personFileRef.current || !garmentFileRef.current) return;

    setStatus("uploading");
    setError(null);
    setResultUrl(null);

    const formData = new FormData();
    formData.append("personImage", personFileRef.current);
    formData.append("garmentImage", garmentFileRef.current);
    formData.append("category", category);
    formData.append("garmentDescription", garmentDescription);

    try {
      setStatus("generating");
      const res = await fetch("/api/try-on", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      setResultUrl(data.resultUrl);
      setStatus("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("error");
    }
  }

  function handleReset() {
    setPersonPreview(null);
    setGarmentPreview(null);
    setResultUrl(null);
    setStatus("idle");
    setError(null);
    setGarmentDescription("");
    setCategory("upper_body");
    personFileRef.current = null;
    garmentFileRef.current = null;
    if (personInputRef.current) personInputRef.current.value = "";
    if (garmentInputRef.current) garmentInputRef.current.value = "";
  }

  const canGenerate =
    personFileRef.current &&
    garmentFileRef.current &&
    status !== "uploading" &&
    status !== "generating";

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-10">
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">
            Virtual Try-On
          </h1>
          <p className="mt-2 text-zinc-500 dark:text-zinc-400">
            Upload a photo of yourself and a clothing item to see how it looks
            on you.
          </p>
        </header>

        {/* Upload Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Person Image */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Your Photo
            </label>
            <div
              className="relative border-2 border-dashed border-zinc-300 dark:border-zinc-700 rounded-xl h-80 flex items-center justify-center cursor-pointer hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors overflow-hidden bg-white dark:bg-zinc-900"
              onClick={() => personInputRef.current?.click()}
            >
              {personPreview ? (
                <img
                  src={personPreview}
                  alt="Person preview"
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="text-center p-6">
                  <svg
                    className="mx-auto h-10 w-10 text-zinc-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                  <p className="mt-2 text-sm text-zinc-500">
                    Click to upload your photo
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">
                    Front-facing, clear background works best
                  </p>
                </div>
              )}
              <input
                ref={personInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) =>
                  handleFileSelect(e, setPersonPreview, personFileRef)
                }
              />
            </div>
          </div>

          {/* Garment Image */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Clothing Item
            </label>
            <div
              className="relative border-2 border-dashed border-zinc-300 dark:border-zinc-700 rounded-xl h-80 flex items-center justify-center cursor-pointer hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors overflow-hidden bg-white dark:bg-zinc-900"
              onClick={() => garmentInputRef.current?.click()}
            >
              {garmentPreview ? (
                <img
                  src={garmentPreview}
                  alt="Garment preview"
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="text-center p-6">
                  <svg
                    className="mx-auto h-10 w-10 text-zinc-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                    />
                  </svg>
                  <p className="mt-2 text-sm text-zinc-500">
                    Click to upload clothing item
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">
                    Flat-lay or on-hanger photo works best
                  </p>
                </div>
              )}
              <input
                ref={garmentInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) =>
                  handleFileSelect(e, setGarmentPreview, garmentFileRef)
                }
              />
            </div>
          </div>
        </div>

        {/* Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100"
            >
              <option value="upper_body">Upper Body</option>
              <option value="lower_body">Lower Body</option>
              <option value="dresses">Dresses</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
              Garment Description{" "}
              <span className="text-zinc-400">(optional)</span>
            </label>
            <input
              type="text"
              value={garmentDescription}
              onChange={(e) => setGarmentDescription(e.target.value)}
              placeholder="e.g. blue denim jacket"
              className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400"
            />
          </div>
        </div>

        {/* Generate Button */}
        <div className="flex gap-3 justify-center mb-10">
          <button
            onClick={handleGenerate}
            disabled={!canGenerate}
            className="px-8 py-3 rounded-full bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-medium text-sm hover:bg-zinc-700 dark:hover:bg-zinc-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {status === "generating" ? "Generating..." : "Generate Try-On"}
          </button>
          {(personPreview || garmentPreview || resultUrl) && (
            <button
              onClick={handleReset}
              className="px-6 py-3 rounded-full border border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 font-medium text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              Reset
            </button>
          )}
        </div>

        {/* Loading State */}
        {status === "generating" && (
          <div className="text-center py-16">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-zinc-300 border-t-zinc-900 dark:border-zinc-700 dark:border-t-zinc-100" />
            <p className="mt-4 text-sm text-zinc-500">
              Generating your try-on image... This usually takes 15-30 seconds.
            </p>
          </div>
        )}

        {/* Error State */}
        {status === "error" && error && (
          <div className="rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950 p-4 text-center">
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          </div>
        )}

        {/* Result */}
        {status === "done" && resultUrl && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-center text-zinc-900 dark:text-zinc-100">
              Result
            </h2>
            <div className="flex justify-center">
              <div className="rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                <img
                  src={resultUrl}
                  alt="Virtual try-on result"
                  className="max-h-[600px] object-contain"
                />
              </div>
            </div>
            <div className="flex justify-center">
              <a
                href={resultUrl}
                download="try-on-result.png"
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-2 rounded-full border border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 font-medium text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                Download Image
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
