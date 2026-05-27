import { fetchJson, sendRequest } from "./http";
import type { Tag } from "../types/problem";

export const getTags = () => fetchJson<Tag[]>("/tags", []);

export const createTag = (name: string) =>
  fetchJson<Tag>("/tags", {} as Tag, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name }),
  });

export const deleteTag = async (id: number) => {
  await sendRequest(`/tags/${id}`, {
    method: "DELETE",
  });
};
