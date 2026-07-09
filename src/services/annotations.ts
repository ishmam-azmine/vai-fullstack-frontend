import api from "./api";

export interface Annotation {
  id: number;
  image: string;
  polygons: any[];
  created_at: string;
  user: number;
}

export async function getAnnotations(): Promise<Annotation[]> {
  const response = await api.get("/annotations/");
  return response.data;
}

export async function uploadAnnotation(file: File) {
  const formData = new FormData();

  formData.append("image", file);

  const response = await api.post(
    "/annotations/",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
}

export async function savePolygons(
  annotationId: number,
  polygons: any[]
) {
  const response = await api.patch(
    `/annotations/${annotationId}/`,
    {
      polygons,
    }
  );

  return response.data;
}

export async function deleteAnnotation(
  annotationId: number
) {
  await api.delete(`/annotations/${annotationId}/`);
}