import React from "react";
import { GrPowerReset } from "react-icons/gr";
import { useFlow, useChatWindow } from "react-chatbotify";   // <- useFlow

const ResetBtn: React.FC = () => {
    const { restartFlow }  = useFlow();        // clears history + restarts
    const { toggleChatWindow } = useChatWindow();

    return (
        <div style={{ display: "flex", gap: 8 }}>
            {/* 🔄 RESET – empties the chat then shows the start block */}
            <button
                title="Start over"
                onClick={restartFlow}                 // ← single call does it all
                style={{
                    background: "transparent",
                    border: "none",
                    cursor: "pointer",
                    color: "#ffcc00",
                    fontSize: 20,
                    display: "flex",
                    alignItems: "center"
                }}
            >
                <GrPowerReset />
            </button>

            {/* × CLOSE – collapses the widget */}
            <button
                title="Close chat"
                onClick={() => toggleChatWindow(false)}
                style={{
                    background: "transparent",
                    border: "none",
                    cursor: "pointer",
                    color: "#ffcc00",
                    fontSize: 24,
                    lineHeight: 1
                }}
            >
                {"\u00D7"}
            </button>
        </div>
    );
};

export default ResetBtn;
