import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });


export async function POST(request) {
    try {
        const { message } = await request.json()

        const stream = await groq.chat.completions.create({
            messages: [
                {
                    role: "user",
                    content: message,
                },
            ],
            model: "openai/gpt-oss-20b",
            stream: true
        });

        const encoder = new TextEncoder()

        const readable = new ReadableStream({
            async start(controller){
                for await (const chunks of stream){
                    const content = chunks.choices[0]?.delta?.content || ""
                    if (content) {
                        controller.enqueue(encoder.encode(`data: ${JSON.stringify({content})}\n\n`));
                    }
                }
                controller.close()
            }
        })

        return new Response(readable, {
            headers: {
                'Content-Type': "text/event-stream",
                'Cache-Control': "no-cache",
                'Connection': "keep-alive"
            }
        })

    } catch (error) {
        console.error("OpenAI Error: ", error)
        return Response.json({
            error: "Failed to process request"
        }, { status: 500 })
    }
}