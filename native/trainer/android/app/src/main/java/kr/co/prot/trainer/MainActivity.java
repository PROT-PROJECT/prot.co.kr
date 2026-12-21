package kr.co.prot.trainer;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
import kr.co.prot.app.LocalApiRewrite;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        LocalApiRewrite.applyInDebugBuild(this);
    }
}
