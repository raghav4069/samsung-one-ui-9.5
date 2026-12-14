package com.gaur.center;

import android.accessibilityservice.AccessibilityService;
import android.content.Intent;
import android.view.KeyEvent;
import android.view.accessibility.AccessibilityEvent;

public class VolumeKeyService extends AccessibilityService {
    @Override public void onAccessibilityEvent(AccessibilityEvent event) { }
    @Override public void onInterrupt() { }
    @Override protected boolean onKeyEvent(KeyEvent event) {
        if(event.getAction()==KeyEvent.ACTION_DOWN && (event.getKeyCode()==KeyEvent.KEYCODE_VOLUME_UP || event.getKeyCode()==KeyEvent.KEYCODE_VOLUME_DOWN)) {
            Intent i=new Intent(this,PanelService.class);
            i.setAction(PanelService.ACTION_VOLUME);
            i.putExtra("direction",event.getKeyCode()==KeyEvent.KEYCODE_VOLUME_UP?1:-1);
            startService(i);
            return true;
        }
        return super.onKeyEvent(event);
    }
}