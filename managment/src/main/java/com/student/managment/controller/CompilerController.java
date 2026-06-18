package com.student.managment.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.student.managment.service.CompilerService;
import java.util.Map;

@RestController
@RequestMapping("/api/user/compiler")
@CrossOrigin(origins = "${app.cors.allowed-origins:http://localhost:3000}")
public class CompilerController {

    @Autowired
    private CompilerService compilerService;

    @PostMapping("/run")
    public CompilerService.ExecutionResult runCode(@RequestBody Map<String, String> request) {
        String language = request.get("language");
        String code = request.get("code");
        if (language == null || code == null) {
            return new CompilerService.ExecutionResult("", "Language and code parameters are required ❌", -1);
        }
        return compilerService.runCode(language, code);
    }
}
