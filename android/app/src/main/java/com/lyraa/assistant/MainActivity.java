package com.lyraa.assistant;

import android.Manifest;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import android.webkit.PermissionRequest;

import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;

import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebChromeClient;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(LyraaNativePlugin.class);
        super.onCreate(savedInstanceState);
        requestVoicePermissions();
        getBridge().getWebView().setWebChromeClient(new MicWebChromeClient(getBridge()));
    }

    /**
     * getUserMedia inside the WebView only succeeds once the app itself holds
     * RECORD_AUDIO, so ask up front rather than mid-conversation.
     */
    private void requestVoicePermissions() {
        java.util.ArrayList<String> needed = new java.util.ArrayList<>();
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO)
                != PackageManager.PERMISSION_GRANTED) {
            needed.add(Manifest.permission.RECORD_AUDIO);
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU
                && ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS)
                != PackageManager.PERMISSION_GRANTED) {
            needed.add(Manifest.permission.POST_NOTIFICATIONS);
        }
        if (!needed.isEmpty()) {
            ActivityCompat.requestPermissions(this, needed.toArray(new String[0]), 9001);
        }
    }

    /** Grants the WebView the mic it already has at the OS level. */
    private class MicWebChromeClient extends BridgeWebChromeClient {
        MicWebChromeClient(com.getcapacitor.Bridge bridge) {
            super(bridge);
        }

        @Override
        public void onPermissionRequest(final PermissionRequest request) {
            boolean hasMic = ContextCompat.checkSelfPermission(
                MainActivity.this, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED;
            if (hasMic) {
                runOnUiThread(() -> request.grant(request.getResources()));
            } else {
                requestVoicePermissions();
                super.onPermissionRequest(request);
            }
        }
    }
}
