package com.gasstation.controller;

import com.gasstation.exception.ResourceNotFoundException;
import com.gasstation.model.Setting;
import com.gasstation.repository.SettingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/settings")
@RequiredArgsConstructor
public class SettingController {

    private final SettingRepository settingRepository;

    @GetMapping
    public ResponseEntity<Map<String, String>> getAllSettings() {
        Map<String, String> settings = settingRepository.findAll()
                .stream()
                .collect(Collectors.toMap(Setting::getSettingKey, Setting::getSettingValue));
        return ResponseEntity.ok(settings);
    }

    @PutMapping("/{key}")
    public ResponseEntity<Setting> updateSetting(
            @PathVariable String key,
            @RequestBody Map<String, String> body) {
        Setting setting = settingRepository.findById(key)
                .orElseThrow(() -> new ResourceNotFoundException("Setting not found: " + key));
        setting.setSettingValue(body.get("value"));
        return ResponseEntity.ok(settingRepository.save(setting));
    }
}
