import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { addQuestion } from "../../services/question";
import { Editor } from "primereact/editor";
import { Button, InputField } from "../../components/common";

const AddQuestion = () => {
  const [title, setTitle] = useState("");
  const [description, setDesc] = useState("");
  const [tags, setTags] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (!userData) {
      navigate("/");
    }
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    //   const tag = tags.split(",").map((tag) => tag.trim());
    const tagArray = tags
      .split(",")
      .map((tag: string) => tag.trim())
      .filter((tag: string) => tag.length > 0); // Filter out empty tags

    const userData = localStorage.getItem("user");
    if (!userData) {
      throw new Error("User not found in localStorage");
    }
    const user = JSON.parse(userData);
    const userId = user?.id;
    await addQuestion({
      title: title,
      description: description,
      tags: tagArray,
      user_id: userId,
    });
    navigate("/questions");
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white shadow-md rounded">
      <h2 className="text-xl font-bold mb-4">Ask a New Question</h2>
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <InputField
            label="Title"
            name="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            noStyle
          />
        </div>
        <div className="mb-4">
          <label className="block font-medium mb-1">Description</label>
          <div style={{ border: "1px solid" }}>
            <Editor
              value={description}
              onTextChange={(e) => setDesc(e.htmlValue ?? "")}
              style={{
                height: "320px",
              }}
            />
          </div>
        </div>
        <div className="mb-4">
          <InputField
            label="Tags"
            name="tags"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            noStyle
          />
        </div>
        <Button
          text="Post Question"
          type="submit"
          //   onClick={onClose}
          variant="primary"
        />
      </form>
    </div>
  );
};

export default AddQuestion;
