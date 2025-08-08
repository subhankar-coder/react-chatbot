import React, { useState } from "react";
import { Params } from "react-chatbotify";

interface Props {
    prompts: string[];
    params: Params;
}

const PromptButtons: React.FC<Props> = ({ prompts, params }) => {
    const [visible, setVisible] = useState(true);

    const clickPrompt = (text: string) => {
        const input = document.querySelector(
            ".rcb-chat-input textarea"
        ) as HTMLTextAreaElement | null;

        if (!input) return;

        input.value = text;
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.dispatchEvent(
            new KeyboardEvent("keydown", { key: "Enter", bubbles: true })
        );
    };

    if (!visible) return null; // hidden

    return (
        <div
            style={{
                position: "relative",
                display: "flex",
                flexWrap: "wrap",
                gap: "6px",
                justifyContent: "center",
                padding: "6px 32px 6px 0", // right padding leaves room for the X button
                maxHeight: "50px",
                overflowY: "auto",
                overflowX: "hidden",
                scrollbarWidth: "thin",
                scrollbarColor: "#b40001 #f1f1f1",
            }}
        >
            {/* Close (X) button */}
            <button
                aria-label="Close prompt bar"
                onClick={() => setVisible(false)}
                style={{
                    position: "absolute",
                    top: "4px",
                    right: "4px",
                    width: "20px",
                    height: "20px",
                    borderRadius: "50%",
                    border: "1px solid #b40001",
                    background: "#fff",
                    color: "#b40001",
                    fontSize: "14px",
                    lineHeight: "18px",
                    padding: 0,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                }}
                onMouseEnter={(e) => {
                    const btn = e.currentTarget;
                    btn.style.background = "#b40001";
                    btn.style.color = "#fff";
                }}
                onMouseLeave={(e) => {
                    const btn = e.currentTarget;
                    btn.style.background = "#fff";
                    btn.style.color = "#b40001";
                }}
            >
                &times;
            </button>

            {/* Prompt chips */}
            {prompts.map((p, i) => (
                <button
                    key={i}
                    title={p}
                    onClick={() => clickPrompt(p)}
                    style={{
                        padding: "4px 14px",
                        maxWidth: "200px",
                        borderRadius: "9999px",
                        border: "1px dashed #b40001",
                        background: "#fff",
                        color: "#b40001",
                        fontSize: "11px",
                        lineHeight: 1.15,
                        fontWeight: 600,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        cursor: "pointer",
                        transition: "all .2s ease",
                    }}
                    onMouseEnter={(e) => {
                        const btn = e.currentTarget;
                        btn.style.background = "#b40001";
                        btn.style.color = "#fff";
                    }}
                    onMouseLeave={(e) => {
                        const btn = e.currentTarget;
                        btn.style.background = "#fff";
                        btn.style.color = "#b40001";
                    }}
                >
                    {p}
                </button>
            ))}
        </div>
    );
};

export default PromptButtons;
