import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Params } from "react-chatbotify";
import PromptButtons from "./PromptButton";


const SalesPromptsInner: React.FC<{ params: Params }> = ({ params }) => {
    const [ready, setReady] = useState(false);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [portalContainer, setPortalContainer] = useState<HTMLElement | null>(null);

    useEffect(() => {
        (async () => {
            try {
                const res = await fetch(
                    "https://jsonplaceholder.typicode.com/posts?userId=1"
                );
                const data = (await res.json()).slice(0, 3);
                const list = data
                    .map((p: any, i: number) => `• Package ${i + 1}: ${p.title}`)
                    .join("\n");

                await params.injectMessage(
                    `📦 Packages:\n${list}\n\nWhich one interests you?`,
                    "bot"
                );

                setReady(true);
                setShowSuggestions(true);

            } catch (err) {
                await params.injectMessage("❌ Couldn't load packages right now.", "bot");
                setReady(true);
                setShowSuggestions(true);
            }
        })();
    }, [params]);

    // Create portal container
    // In your SalesPrompts component, update the portal container creation:
    useEffect(() => {
        if (ready && showSuggestions) {
            const inputContainer = document.querySelector('.rcb-chat-input-container') ||
                document.querySelector('[class*="input"]') ||
                document.querySelector('form') ||
                document.querySelector('.rcb-chat-input');

            if (inputContainer) {
                const container = document.createElement('div');
                container.id = 'prompt-buttons-portal';

                // 🔥 FIXED: Static positioning that won't move
                container.style.cssText = `
                padding: 10px;
                width: calc(100% - 16px);
                max-width: 100%;
                max-height: 180px;
                overflow-y: auto;
                background: linear-gradient(180deg,#fffdfb 0%,#fff6f3 100%);
                border-radius: 6px;
                box-shadow: 0 3px 8px rgba(0,0,0,0.15);
                position: absolute;
                bottom: 180px;
                left: 8px;
                right: 8px;
                z-index: 1400;
                margin: 0 !important;
                transform: none !important;
                transition: none !important;
            `;

                // Insert into chat window instead of relative to input
                const chatWindow = document.querySelector('.rcb-chat-window');
                if (chatWindow) {
                    chatWindow.appendChild(container);
                    setPortalContainer(container);
                }
            }
        }

        return () => {
            const existingContainer = document.getElementById('prompt-buttons-portal');
            if (existingContainer) {
                existingContainer.remove();
            }
            setPortalContainer(null);
        };
    }, [ready, showSuggestions]);

    // Hide prompt buttons when user starts typing
    useEffect(() => {
        if (showSuggestions && ready) {
            const input = document.querySelector('.rcb-chat-input textarea');
            if (!input) return;

            const handleInput = () => setShowSuggestions(false);
            input.addEventListener("input", handleInput);

            return () => {
                input.removeEventListener("input", handleInput);
            };
        }
    }, [showSuggestions, ready]);



    const handlePromptInteraction = () => {
        setShowSuggestions(false);
    };

    // Render PromptButtons using React Portal
    return ready && showSuggestions && portalContainer ?
        createPortal(
            <div onClick={handlePromptInteraction}>
                <PromptButtons
                    prompts={[
                        "What are your sales packages?",
                        "I want to speak with a sales representative",
                        "What are your pricing options?"
                    ]}
                    params={params}
                />
            </div>,
            portalContainer
        ) : null;
};

const SalesPrompts = (params: Params) => <SalesPromptsInner params={params} />;
export default SalesPrompts;
