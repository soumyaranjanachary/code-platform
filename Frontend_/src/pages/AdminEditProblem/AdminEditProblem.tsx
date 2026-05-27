import { useEffect, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import ProblemForm from "../../components/ProblemForm";
import { getProblemById, getTags, updateProblem } from "../../api";
import {
  joinConstraints,
  toProblemFormData,
  type Problem,
  type ProblemFormData,
} from "../../types";
import { isAdminUser } from "../../session";
import "./AdminEditProblem.css";

export default function AdminEditProblem() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [allTags, setAllTags] = useState<string[]>([]);
  const [form, setForm] = useState<ProblemFormData | null>(null);

  // Load the existing problem and the shared tag list.
  useEffect(() => {
    if (id) {
      getProblemById(id).then((problem: Problem) => {
        setForm(toProblemFormData(problem));
      });
    }

    getTags().then((tags) => {
      setAllTags(tags.map((tag) => tag.name));
    });
  }, [id]);

  if (!isAdminUser()) {
    return <Navigate to="/login" />;
  }

  if (!form) {
    return <p className="p-6 text-lg">Loading...</p>;
  }

  // Strip the UI-only fields and send the clean backend payload.
  const handleSubmit = async () => {
    try {
      const payload = {
        ...form,
        constraints: joinConstraints(form.constraints),
        tags: form.tags.map((name) => ({ name })),
        testCases: form.testCases.map((testCase) => ({
          input: testCase.input,
          expectedOutput: testCase.expectedOutput,
          sample: testCase.sample,
        })),
      };

      await updateProblem(Number(id), payload);
      alert("Updated successfully");
      navigate("/admin");
    } catch (error) {
      alert(error instanceof Error ? error.message : "Failed to update problem");
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <p className="app-kicker">Admin</p>
          <h1 className="admin-page-title">Edit problem</h1>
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
        submitLabel="Save Changes"
        form={form}
        onChange={setForm}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
