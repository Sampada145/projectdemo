package com.student.managment.service;

import org.springframework.stereotype.Service;
import java.io.*;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

@Service
public class CompilerService {

    public static class ExecutionResult {
        private String output;
        private String error;
        private int exitCode;

        public ExecutionResult(String output, String error, int exitCode) {
            this.output = output;
            this.error = error;
            this.exitCode = exitCode;
        }

        public String getOutput() { return output; }
        public String getError() { return error; }
        public int getExitCode() { return exitCode; }
    }

    public ExecutionResult runCode(String language, String code) {
        String uuid = UUID.randomUUID().toString();
        Path tempDir;
        try {
            tempDir = Files.createTempDirectory("compiler_" + uuid);
        } catch (IOException e) {
            return new ExecutionResult("", "Failed to create temp directory: " + e.getMessage(), -1);
        }

        File dir = tempDir.toFile();
        dir.deleteOnExit();

        String fileName = "";
        String compileCmd = "";
        String runCmd = "";
        boolean needsCompile = false;

        if ("python".equalsIgnoreCase(language)) {
            fileName = "script.py";
            runCmd = "python3 script.py";
        } else if ("java".equalsIgnoreCase(language)) {
            fileName = "Main.java";
            compileCmd = "javac Main.java";
            runCmd = "java Main";
            needsCompile = true;
        } else if ("c".equalsIgnoreCase(language)) {
            fileName = "program.c";
            compileCmd = "gcc program.c -o program";
            runCmd = "./program";
            needsCompile = true;
        } else if ("cpp".equalsIgnoreCase(language)) {
            fileName = "program.cpp";
            compileCmd = "g++ program.cpp -o program";
            runCmd = "./program";
            needsCompile = true;
        } else {
            return new ExecutionResult("", "Unsupported language: " + language, -1);
        }

        File sourceFile = new File(dir, fileName);
        try (FileWriter writer = new FileWriter(sourceFile)) {
            writer.write(code);
        } catch (IOException e) {
            cleanup(dir);
            return new ExecutionResult("", "Failed to write source code: " + e.getMessage(), -1);
        }

        // Compilation
        if (needsCompile) {
            try {
                ProcessBuilder pb = new ProcessBuilder(compileCmd.split(" "));
                pb.directory(dir);
                Process process = pb.start();
                boolean completed = process.waitFor(10, TimeUnit.SECONDS);
                if (!completed) {
                    process.destroyForcibly();
                    cleanup(dir);
                    return new ExecutionResult("", "Compilation timed out after 10 seconds", -1);
                }
                if (process.exitValue() != 0) {
                    String error = readStream(process.getErrorStream());
                    cleanup(dir);
                    return new ExecutionResult("", "Compilation Error:\n" + error, process.exitValue());
                }
            } catch (Exception e) {
                cleanup(dir);
                return new ExecutionResult("", "Compilation failed: " + e.getMessage(), -1);
            }
        }

        // Execution
        try {
            ProcessBuilder pb = new ProcessBuilder(runCmd.split(" "));
            pb.directory(dir);
            Process process = pb.start();
            boolean completed = process.waitFor(10, TimeUnit.SECONDS);
            if (!completed) {
                process.destroyForcibly();
                cleanup(dir);
                return new ExecutionResult("", "Execution timed out after 10 seconds", -1);
            }

            String output = readStream(process.getInputStream());
            String error = readStream(process.getErrorStream());

            cleanup(dir);
            return new ExecutionResult(output, error, process.exitValue());
        } catch (Exception e) {
            cleanup(dir);
            return new ExecutionResult("", "Execution failed: " + e.getMessage(), -1);
        }
    }

    private String readStream(InputStream is) throws IOException {
        StringBuilder sb = new StringBuilder();
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(is))) {
            String line;
            while ((line = reader.readLine()) != null) {
                sb.append(line).append("\n");
            }
        }
        return sb.toString();
    }

    private void cleanup(File dir) {
        try {
            File[] files = dir.listFiles();
            if (files != null) {
                for (File f : files) {
                    f.delete();
                }
            }
            dir.delete();
        } catch (Exception e) {
            // Ignore
        }
    }
}
