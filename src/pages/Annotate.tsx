import { useEffect, useState } from "react";

import DashboardLayout from "../layouts/DashboardLayout";
import AnnotationCanvas from "../components/AnnotationCanvas";

import {
  getAnnotations,
  uploadAnnotation,
  deleteAnnotation,
} from "../services/annotations";

import type { Annotation } from "../services/annotations";

export default function Annotate() {
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [selectedImage, setSelectedImage] =
    useState<Annotation | null>(null);

  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function loadImages() {
    const data = await getAnnotations();

    setAnnotations(data);

    if (data.length > 0) {
      setSelectedImage((current) => {
        if (!current) return data[0];

        const updated = data.find(
          (annotation) => annotation.id === current.id
        );

        return updated ?? data[0];
      });
    } else {
      setSelectedImage(null);
    }
  }

  useEffect(() => {
    loadImages();
  }, []);

  async function handleUpload(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    try {
      setUploading(true);

      await uploadAnnotation(file);

      await loadImages();

      event.target.value = "";
    } finally {
      setUploading(false);
    }
  }

  const currentIndex = selectedImage
    ? annotations.findIndex(
        (image) => image.id === selectedImage.id
      )
    : -1;

  function previousImage() {
    if (currentIndex <= 0) return;

    setSelectedImage(annotations[currentIndex - 1]);
  }

  function nextImage() {
    if (
      currentIndex === -1 ||
      currentIndex >= annotations.length - 1
    )
      return;

    setSelectedImage(annotations[currentIndex + 1]);
  }

  async function handleDeleteImage() {
    if (!selectedImage) return;

    const confirmed = window.confirm(
      "Delete this image and all its annotations?"
    );

    if (!confirmed) return;

    try {
      setDeleting(true);

      const deletedId = selectedImage.id;

      await deleteAnnotation(deletedId);

      const updatedImages = annotations.filter(
        (image) => image.id !== deletedId
      );

      setAnnotations(updatedImages);

      if (updatedImages.length === 0) {
        setSelectedImage(null);
        return;
      }

      const nextIndex = Math.min(
        currentIndex,
        updatedImages.length - 1
      );

      setSelectedImage(updatedImages[nextIndex]);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <DashboardLayout>

      <div className="mb-8 flex items-center justify-between">

        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Image Annotation
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Upload images and create polygon annotations.
          </p>
        </div>

        <div className="flex gap-3">

          <label
            className={`rounded-xl px-5 py-2.5 font-medium text-white shadow-md transition-all duration-200 ease-out active:scale-95 ${
              uploading
                ? "cursor-not-allowed bg-blue-400"
                : "cursor-pointer bg-blue-600 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg"
            }`}
          >
            {uploading ? "Uploading..." : "Upload Image"}

            <input
              hidden
              disabled={uploading}
              type="file"
              accept="image/*"
              onChange={handleUpload}
            />
          </label>

          {selectedImage && (
            <button
              onClick={handleDeleteImage}
              disabled={deleting}
              className="rounded-xl bg-red-600 px-5 py-2.5 font-medium text-white shadow-md transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-red-700 hover:shadow-lg active:scale-95 disabled:cursor-not-allowed disabled:bg-red-300 disabled:hover:translate-y-0"
            >
              {deleting ? "Deleting..." : "Delete Image"}
            </button>
          )}

        </div>

      </div>

      <div className="grid grid-cols-12 gap-6">

        <div className="col-span-3 rounded-3xl bg-white p-6 shadow-lg transition-all duration-300">

          <div className="mb-5 flex items-center justify-between">

            <h2 className="text-lg font-semibold text-slate-800">
              Images
            </h2>

            <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium">
              {annotations.length}
            </span>

          </div>

          {annotations.length === 0 ? (

            <div className="rounded-3xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-400">
              No uploaded images.
            </div>

          ) : (

            <div className="space-y-5">

              {annotations.map((annotation, index) => (

                <button
                  key={annotation.id}
                  onClick={() => setSelectedImage(annotation)}
                  className={`group w-full overflow-hidden rounded-2xl border text-left shadow-sm transition-all duration-300 ease-out ${
                    selectedImage?.id === annotation.id
                      ? "scale-[1.02] border-blue-500 ring-2 ring-blue-300 shadow-xl"
                      : "border-slate-200 hover:-translate-y-1 hover:border-blue-300 hover:shadow-xl"
                  }`}
                >
                  <img
                    src={annotation.image}
                    alt="Uploaded"
                    className="h-28 w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />

                  <div className="p-3">

                    <p className="font-semibold text-slate-800">
                      Image {index + 1}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {new Date(
                        annotation.created_at
                      ).toLocaleString()}
                    </p>

                  </div>

                </button>

              ))}

            </div>

          )}

        </div>

        <div className="col-span-9 rounded-3xl bg-white p-6 shadow-lg transition-all duration-300">

          {selectedImage ? (
            <>

              <div className="mb-6 flex items-center justify-between">

                <button
                  onClick={previousImage}
                  disabled={currentIndex <= 0}
                  className="rounded-xl bg-slate-700 px-4 py-2 text-white shadow transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-slate-800 hover:shadow-lg active:scale-95 disabled:opacity-40"
                >
                  ← Previous
                </button>

                <div className="rounded-full bg-slate-100 px-5 py-2 font-semibold text-slate-700 shadow-sm">
                  Image {currentIndex + 1} of {annotations.length}
                </div>

                <button
                  onClick={nextImage}
                  disabled={
                    currentIndex >= annotations.length - 1
                  }
                  className="rounded-xl bg-slate-700 px-4 py-2 text-white shadow transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-slate-800 hover:shadow-lg active:scale-95 disabled:opacity-40"
                >
                  Next →
                </button>

              </div>

              <AnnotationCanvas
                annotationId={selectedImage.id}
                imageUrl={selectedImage.image}
                initialPolygons={selectedImage.polygons}
                onSaved={loadImages}
              />

            </>
          ) : (

            <div className="flex h-[600px] items-center justify-center rounded-3xl border-2 border-dashed border-slate-300 bg-slate-50">

              <div className="text-center">

                <div className="mb-4 text-6xl">
                  🖼️
                </div>

                <h3 className="text-2xl font-semibold text-slate-700">
                  No Image Selected
                </h3>

                <p className="mt-3 text-slate-500">
                  Upload an image to begin annotating.
                </p>

              </div>

            </div>

          )}

        </div>

      </div>

    </DashboardLayout>
  );
}