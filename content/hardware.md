# Systemcore hardware and driver controls

Reconcile each hardware device with the actual Systemcore connector, vendor API, and firmware. The same Java compile can represent several different physical configurations.

## Audit the hardware map {#ports}

Record device type, CAN ID, intended bus, connector, signal direction, and vendor firmware. For discrete hardware, record channel and whether the code uses inputs, outputs, PWM, or a shared pin. Check whether each old numeric channel still selects the same pin in Alpha 8. Use typed constructors where the installed driver requires them, such as CAN ports. Preserve sensor scaling, zero reference, and sign.

Installed Alpha 8 Javadocs expose packages such as `org.wpilib.hardware.discrete` for analog and digital IO, `org.wpilib.hardware.rotation` for encoders, `org.wpilib.hardware.led` for `AddressableLED`, and `org.wpilib.hardware.power` and `.pneumatic` for power and pneumatics. PWM controller drivers are under `org.wpilib.drivers.motor`. Check the target-specific constructors and hardware constraints before wiring.

## CAN and Phoenix configuration {#can}

```java Alpha 8 CAN example using S1
import com.ctre.phoenix6.CANBus;
import com.ctre.phoenix6.hardware.TalonFX;
import com.revrobotics.spark.SparkMax;
import com.revrobotics.spark.SparkLowLevel.MotorType;
import org.wpilib.hardware.bus.CANPort;

var phoenixBus = new CANBus(CANPort.CAN_S1);
var driveMotor = new TalonFX(driveId, phoenixBus);
var steerMotor = new SparkMax(CANPort.CAN_S1, steerId, MotorType.kBrushless);
```

Map each bus to your wiring. Pass the appropriate CTRE bus to each device. If your configuration uses integer REV bus indices, translate them to the corresponding typed `CANPort` at the IO boundary. Earlier alpha-only `CANBus.systemcore(...)` and REV integer-bus constructors were intermediate solutions.

Inspect Phoenix control requests, position/velocity types, follower relationships, update frequencies, status aggregation, and bus optimization. Check inversion, neutral modes, gains, limits and failure behavior at low power. CAN IDs can repeat on different physical buses, so include the bus in every diagnostic and device inventory.

## REV signals and steering math {#rev}

With the pinned REV Alpha 9 vendor API, read `Signal<T>` values through `get()` and check `isValid()`. Retain the last accepted component value if your health policy requires it, and set connection/fault state from the invalid sample. Multiply duty cycle by bus voltage only when both signals are valid. For odometry, queue a whole accepted sample with its timestamp. Also check explicit Spark reset/persist settings, `SparkLowLevel.ControlType`, and the `setSetpoint` closed-loop call.

REVLib Alpha 9 removed encoder conversion factors. Move the conversions to the IO boundary. If `R` is motor rotations per mechanism revolution and `f = 2π / R`, preserve the existing radian API this way.

| Quantity | Conversion |
| --- | --- |
| Raw encoder position | Motor rotations × `f` |
| Raw encoder velocity | Motor RPM × `f / 60` |
| Native setpoint or position seed | Mechanism radians ÷ `f` |
| Native P/D gains for the same output | Existing per-radian P/D × `f` |
| Wrap for one mechanism revolution starting at zero | Native rotations from `0` to `R` |

Apply the same conversion to asynchronous odometry samples, absolute-reference seeds, offsets, limits, and wrap. Preserve your own sign conventions. The REVLib Alpha 9 `EncoderConfig` lacks the old Hall/UVW measurement period and average-depth settings. Record the old values and measure filtering and wrapping behavior with matched firmware before trusting closed-loop steering. The arithmetic tests do not measure native firmware dynamics.

## Removed and unsupported hardware {#unsupported}

Search for relay outputs, analog outputs and gyros, SPI sensors such as ADIS16448/ADIS16470/ADXRS450, ADXL345 SPI usage, `DigitalGlitchFilter`, `AnalogTrigger`, DMA, `Counter`, `Ultrasonic`, `DigitalSource`, interrupt classes, servos, AxisCamera, and Nidec Dynamo. Check old Jaguar and roboRIO built-in sensor assumptions too. For every match, verify the exact installed API, Systemcore hardware capability, and compatible controller or sensor options. Some fixes need a hardware design change. For an Axis network camera, WPILib points to `HttpCamera` as a possibility, subject to camera stream support. [WPILib removed hardware features](https://docs.wpilib.org/en/latest/docs/yearly-overview/removed-features.html#hardware)

## Driver Station transport {#controls}

For the Systemcore Driver Station and SDL-style controls, check whether `CommandGamepad` and `GamepadSim` match your controller. A synthetic NI mapping test can pass while axes are wrong on the physical gamepad. In the SDL mapping described here the right stick is on axes 2/3, triggers on 4/5, and the D-pad uses buttons. The installed Javadocs expose multiple controller wrappers, so choose by actual transport and test the controller that will be used.

| Xbox-style action | `CommandGamepad` equivalent |
| --- | --- |
| `a()`, `b()`, `x()`, `y()` | `faceDown()`, `faceRight()`, `faceLeft()`, `faceUp()` |
| `povUp()` / `povDown()` / `povLeft()` / `povRight()` | `dpadUp()` / `dpadDown()` / `dpadLeft()` / `dpadRight()` |
| `RumbleType.kBothRumble` | Issue matching `LEFT_RUMBLE` and `RIGHT_RUMBLE` writes on the underlying `GenericHID` |

If your drive code already applies shaping, check the four axis and two trigger deadbands in the gamepad wrapper so the two layers preserve your intended response. Verify both USB ports, previous axis signs, button edges, command defaults, held/toggled bindings, and rumble recipients. A local `simgui-ds.json` GUID or `useGamepad` toggle is environment-specific. Test the production controller factory with `GamepadSim` and verify the physical axes and buttons through the intended Driver Station.
