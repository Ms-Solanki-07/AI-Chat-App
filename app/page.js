"use client"
import Image from "next/image";
import styles from "./page.module.css";
import { useState } from "react";


export default function Home() {
    const [message, setMessage] = useState("");
    const [response, setResponse] = useState("");
    const [streaming, setStreaming] = useState("");
    const [loading, setLoading] = useState();
    const [streamResponse, setStreamingResponse] = useState("");

    const handleChat = async () => {
        setLoading(true)
        setResponse("")

        try {
            const res = await fetch('/api/chat', {
                method: "POST",
                headers: {
                    "Content-Type": "applicaion/json"
                },
                body: JSON.stringify({ message })
            })

            const data = await res.json()
            setResponse(data.response)

        } catch (error) {
            setResponse("Error : " + error.message)
        }

        setLoading(false)
    };


    const handleStreamChat = async () => {
        setStreaming(true)
        setStreamingResponse("")

        try {
            const res = await fetch('/api/chat-stream', {
                method: "POST",
                headers: {
                    'Content-Type': "application/json"
                },
                body: JSON.stringify({ message })
            })

            const reader = res.body.getReader()
            const decoder = new TextDecoder()

            while (true) {
                const { done, value } = await reader.read()
                if (done) break;

                const chunk = decoder.decode(value)
                const lines = chunk.split("\n")

                for (const line of lines) {
                    if (line.startsWith("data: ")) {
                        const data = JSON.parse(line.slice(6))
                        console.log("data:", data.content)
                        setStreamingResponse((prev) => prev + data.content)
                    }
                }
            }
        } catch (error) {
            console.log("Streaming Error: ", error.message)
        }
        setStreaming(false)
    }

    return (
        <div className={styles.page}>
            <h1>Get started with an AI app</h1>
            <div>
                <textarea
                    value={message}
                    onChange={(e) => { setMessage(e.target.value) }}
                    placeholder="Enter your prompt or message"
                    rows={4}
                    style={{ width: "100%", marginBottom: "10px", padding: "6px" }}
                />
            </div>
                <div 
                    style={{display: "flex", gap: "12px"}}
                >
                    <div>
                        <button
                            onClick={handleChat}
                            style={{ padding: "10px 20px", backgroundColor: "black" }}
                        >{loading ? "Loading..." : "Chat"}</button>
                    </div>
                    <div>
                        <button
                            onClick={handleStreamChat}
                            style={{ padding: "10px 20px", backgroundColor: "black" }}
                        >{streaming ? "Loading..." : "Stream Chat"}</button>
                    </div>
                </div>

                <div>
                    <div
                        style={{
                            border: "1px solid white",
                            padding: "8px",
                            whiteSpace: "pre-wrap",
                            fontSize: "22px",
                            marginTop: '8px'
                        }}
                    >
                        {response}
                    </div>
                    <div
                        style={{
                            border: "1px solid white",
                            padding: "8px",
                            whiteSpace: "pre-wrap",
                            fontSize: "22px",
                            marginTop: "8px"
                        }}
                    >
                        {streamResponse}
                    </div>
                </div> 
        </div>
    );
}
