import { NextResponse } from "next/server";
import { spawn } from "child_process";
import path from "path";

export async function POST(req: Request) {
  try {
    const { userId } = await req.json();

    // Path to the python script
    const scriptPath = path.join(process.cwd(), "ml", "recommend.py");

    // Spawn python process
    const pythonProcess = spawn("python", [scriptPath]);

    // Send input data to python via stdin
    pythonProcess.stdin.write(JSON.stringify({ user_id: userId }));
    pythonProcess.stdin.end();

    // Collect output from python
    let resultData = "";
    for await (const chunk of pythonProcess.stdout) {
      resultData += chunk;
    }

    let errorData = "";
    for await (const chunk of pythonProcess.stderr) {
      errorData += chunk;
    }

    if (errorData) {
      console.error("Python Error:", errorData);
    }

    const result = JSON.parse(resultData);

    return NextResponse.json(result);
  } catch (error) {
    console.error("ML Integration Error:", error);
    return NextResponse.json(
      { status: "error", message: "Failed to connect to ML model" },
      { status: 500 }
    );
  }
}
