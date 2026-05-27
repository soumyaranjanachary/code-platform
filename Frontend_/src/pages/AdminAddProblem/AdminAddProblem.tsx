import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import ProblemForm from "../../components/ProblemForm";
import { createProblem, getTags } from "../../api";
import { joinConstraints, toProblemFormData, type ProblemFormData } from "../../types";
import { isAdminUser } from "../../session";
import "./AdminAddProblem.css";

export default function AdminAddProblem() {
  const [allTags, setAllTags] = useState<string[]>([]);
  const [form, setForm] = useState<ProblemFormData>(toProblemFormData());
  const navigate = useNavigate();

  // Load every available tag once for the checkbox list.
  useEffect(() => {
    getTags().then((tags) => {
      setAllTags(tags.map((tag) => tag.name));
    });
  }, []);

  if (!isAdminUser()) {
    return <Navigate to="/login" />;
  }

  // Convert the admin-friendly form shape back to the backend shape before saving.
  const handleSubmit = async () => {
    await createProblem({
      ...form,
      constraints: joinConstraints(form.constraints),
      tags: form.tags.map((name) => ({ name })),
    });

    alert("Problem added");
    setForm(toProblemFormData());
  };

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <p className="app-kicker">Admin</p>
          <h1 className="admin-page-title">Create a new problem</h1>
        </div>

        <button
          onClick={() => navigate("/admin")}
          className="app-button app-button-secondary admin-page-back-button"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>
      </div>

      <ProblemForm
        allTags={allTags}
        submitLabel="Save Problem"
        form={form}
        onChange={setForm}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
