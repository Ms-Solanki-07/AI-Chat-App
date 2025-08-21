import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });


export async function POST(request) {
    try {
        const { message } = await request.json()

        const completion = await groq.chat.completions.create({
            messages: [
                {
                    role: "user",
                    content: message,
                },
            ],
            model: "openai/gpt-oss-20b",
        });

        return Response.json({
            response: completion.choices[0]?.message?.content
        }, { status: 200 })

    } catch (error) {
        console.error("OpenAI Error: ", error)
        return Response.json({
            error: "Failed to process request"
        }, { status: 500 })
    }
}