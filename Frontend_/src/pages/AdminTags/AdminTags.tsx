import { useEffect, useState } from "react";
import { Plus, Tag, Trash2 } from "lucide-react";
import { createTag, deleteTag, getTags } from "../../api";
import type { Tag as TagType } from "../../types";
import "./AdminTags.css";

export default function AdminTags() {
  const [tagName, setTagName] = useState("");
  const [tags, setTags] = useState<TagType[]>([]);

  const fetchTags = () => {
    getTags().then(setTags);
  };

  useEffect(() => {
    fetchTags();
  }, []);

  const handleAddTag = async () => {
    if (!tagName.trim()) {
      return;
    }

    await createTag(tagName);

    setTagName("");
    fetchTags();
  };

  const handleDelete = async (id: number) => {
    try {
      if (!confirm("Delete this tag?")) {
        return;
      }

      await deleteTag(id);
      setTags((currentTags) => currentTags.filter((tag) => tag.id !== id));
    } catch {
      alert("Failed to delete tag");
    }
  };

  return (
    <div className="admin-tags-page">
      <section className="app-card admin-tags-add-card">
        <div className="admin-tags-add-grid">
          <input
            value={tagName}
            onChange={(e) => setTagName(e.target.value)}
            placeholder="Enter a tag name"
            className="app-input"
          />

          <button onClick={handleAddTag} className="app-button app-button-success">
            <Plus size={18} />
            Add Tag
          </button>
        </div>
      </section>

      <section className="app-card admin-tags-list-card">
        <div className="admin-tags-header">
          <div className="admin-tags-icon">
            <Tag size={18} />
          </div>
          <div>
            <h2 className="app-section-title">Available tags</h2>
            <p className="text-sm app-muted">{tags.length} tags on the platform</p>
          </div>
        </div>

        <div className="admin-tags-list">
          {tags.map((tag) => (
            <div key={tag.id} className="admin-tags-pill">
              <span className="font-semibold">{tag.name}</span>
              <button onClick={() => handleDelete(tag.id)} className="admin-tags-delete">
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
