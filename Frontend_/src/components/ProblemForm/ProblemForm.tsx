import { type ReactNode } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { ProblemFormData, TestCase } from "../../types";
import "./ProblemForm.css";

type ProblemFormProps = {
  allTags: string[];
  submitLabel: string;
  form: ProblemFormData;
  onChange: (updatedForm: ProblemFormData) => void;
  onSubmit: () => void | Promise<void>;
};

export default function ProblemForm(props: ProblemFormProps) {
  const { allTags, submitLabel, form, onChange, onSubmit } = props;

  // Small helper so every field update follows the same pattern.
  const updateForm = (changes: Partial<ProblemFormData>) => {
    onChange({
      ...form,
      ...changes,
    });
  };

  // Replaces one item inside an array field such as constraints, hints, or test cases.
  const updateItemAtIndex = <T,>(items: T[], index: number, value: T): T[] => {
    const updatedItems = [...items];
    updatedItems[index] = value;
    return updatedItems;
  };

  const removeItemAtIndex = <T,>(items: T[], index: number): T[] =>
    items.filter((_, currentIndex) => currentIndex !== index);

  const addConstraint = () => updateForm({ constraints: [...form.constraints, ""] });
  const changeConstraint = (index: number, value: string) =>
    updateForm({ constraints: updateItemAtIndex(form.constraints, index, value) });
  const removeConstraint = (index: number) =>
    updateForm({ constraints: removeItemAtIndex(form.constraints, index) });

  // Adds or removes a tag name from the selected tag list.
  const toggleTag = (tagName: string) => {
    const nextTags = form.tags.includes(tagName)
      ? form.tags.filter((currentTag) => currentTag !== tagName)
      : [...form.tags, tagName];

    updateForm({ tags: nextTags });
  };

  const addHint = () => updateForm({ hints: [...form.hints, ""] });
  const changeHint = (index: number, value: string) =>
    updateForm({ hints: updateItemAtIndex(form.hints, index, value) });
  const removeHint = (index: number) =>
    updateForm({ hints: removeItemAtIndex(form.hints, index) });

  const addTestCase = () => {
    const newTestCase: TestCase = {
      input: "",
      expectedOutput: "",
      sample: false,
    };

    updateForm({ testCases: [...form.testCases, newTestCase] });
  };

  const updateTestCase = (index: number, changes: Partial<TestCase>) => {
    const nextTestCases = [...form.testCases];
    nextTestCases[index] = {
      ...nextTestCases[index],
      ...changes,
    };

    updateForm({ testCases: nextTestCases });
  };

  const removeTestCase = (index: number) =>
    updateForm({ testCases: removeItemAtIndex(form.testCases, index) });

  return (
    <div className="problem-form-page">
      <section className="problem-form-layout">
        <div className="problem-form-main-column">
          <div className="app-card problem-form-card">
            <h3 className="app-section-title">Basics</h3>

            <div className="problem-form-fields">
              <input
                placeholder="Title"
                className="app-input"
                value={form.title}
                onChange={(e) => updateForm({ title: e.target.value })}
              />

              <select
                value={form.difficulty}
                onChange={(e) => updateForm({ difficulty: e.target.value })}
                className="app-select"
              >
                <option>Easy</option>
                <option>Medium</option>
                <option>Hard</option>
              </select>

              <textarea
                placeholder="Description"
                className="app-textarea"
                value={form.description}
                onChange={(e) => updateForm({ description: e.target.value })}
              />
            </div>
          </div>

          <FormSection title="Constraints" actionLabel="Add Constraint" onAdd={addConstraint}>
            {form.constraints.map((constraint, index) => (
              <EditableRow
                key={index}
                value={constraint}
                placeholder="Constraint"
                onChange={(value) => changeConstraint(index, value)}
                onDelete={() => removeConstraint(index)}
              />
            ))}
          </FormSection>

          <FormSection title="Hints" actionLabel="Add Hint" onAdd={addHint}>
            {form.hints.length === 0 && <p className="app-muted">No hints added yet.</p>}

            {form.hints.map((hint, index) => (
              <EditableRow
                key={index}
                value={hint}
                placeholder={`Hint ${index + 1}`}
                onChange={(value) => changeHint(index, value)}
                onDelete={() => removeHint(index)}
              />
            ))}
          </FormSection>

          <FormSection title="Test Cases" actionLabel="Add Test Case" onAdd={addTestCase}>
            {form.testCases.length === 0 && (
              <p className="app-muted">Add at least one test case for this problem.</p>
            )}

            {form.testCases.map((testCase, index) => (
              <div key={`test-${index}`} className="app-card-soft problem-form-test-case">
                <div className="problem-form-test-header">
                  <span className="font-semibold">Test Case {index + 1}</span>
                  <button onClick={() => removeTestCase(index)} className="problem-form-icon-button">
                    <Trash2 size={16} />
                  </button>
                </div>

                <textarea
                  placeholder="Input"
                  value={testCase.input}
                  onChange={(e) => updateTestCase(index, { input: e.target.value })}
                  className="app-textarea problem-form-short-textarea"
                />

                

                <textarea
                  placeholder="Expected Output"
                  value={testCase.expectedOutput}
                  onChange={(e) =>
                    updateTestCase(index, { expectedOutput: e.target.value })
                  }
                  className="app-textarea problem-form-short-textarea"
                />

                <label className="problem-form-checkbox-row">
                  <input
                    type="checkbox"
                    checked={testCase.sample}
                    onChange={(e) => updateTestCase(index, { sample: e.target.checked })}
                  />
                  Show this test case as an example
                </label>
              </div>
            ))}
          </FormSection>
        </div>

        <div className="problem-form-side-column">
          <div className="app-card problem-form-card">
            <h3 className="app-section-title">Tags</h3>
            <p className="problem-form-side-text app-muted">
              Pick every topic that belongs to this problem.
            </p>

            <div className="problem-form-tag-list">
              {allTags.map((tagName, index) => {
                const selected = form.tags.includes(tagName);

                return (
                  <label
                    key={`${tagName}-${index}`}
                    className={`problem-form-tag ${selected ? "selected" : ""}`}
                  >
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => toggleTag(tagName)}
                      className="problem-form-hidden-input"
                    />
                    {tagName}
                  </label>
                );
              })}
            </div>
          </div>

          <div className="app-card problem-form-card">
            <h3 className="app-section-title">Starter Code</h3>

            <div className="problem-form-fields">
              <textarea
                value={form.starterCodeJava}
                onChange={(e) => updateForm({ starterCodeJava: e.target.value })}
                placeholder="Java Starter Code"
                className="app-textarea problem-form-code-textarea"
              />

              <textarea
                value={form.starterCodePython}
                onChange={(e) => updateForm({ starterCodePython: e.target.value })}
                placeholder="Python Starter Code"
                className="app-textarea problem-form-code-textarea"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="problem-form-actions">
        <button onClick={onSubmit} className="app-button app-button-success problem-form-submit">
          {submitLabel}
        </button>
      </div>
    </div>
  );
}

function FormSection({
  title,
  actionLabel,
  onAdd,
  children,
}: {
  title: string;
  actionLabel: string;
  onAdd: () => void;
  children: ReactNode;
}) {
  return (
    <div className="app-card problem-form-card">
      <div className="problem-form-section-header">
        <h3 className="app-section-title">{title}</h3>
        <button onClick={onAdd} className="app-button app-button-secondary problem-form-add-button">
          <Plus size={16} />
          {actionLabel}
        </button>
      </div>

      <div className="problem-form-section-body">{children}</div>
    </div>
  );
}

function EditableRow({
  value,
  placeholder,
  onChange,
  onDelete,
}: {
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  onDelete: () => void;
}) {
  return (
    <div className="problem-form-editable-row">
      <input
        value={value}
        placeholder={placeholder}
        className="app-input"
        onChange={(e) => onChange(e.target.value)}
      />
      <button onClick={onDelete} className="problem-form-editable-delete">
        <Trash2 size={16} />
      </button>
    </div>
  );
}
