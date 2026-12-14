# Reconcile build.gradle after importing

Use the official importer to generate the Systemcore build in a separate directory. Compare that generated scaffold with your 2026 build, then restore each customization by purpose. The generated project establishes the Alpha 8 platform wiring, while the 2026 project records what your team needs to keep.

## Compare three builds {#three-builds}

1. Save the working 2026 commit and the exact Gradle, JDK, and vendor versions. Create a migration branch in the original repository.
2. In the Alpha 8 WPILib extension, import the 2026 project into a new directory, choose Systemcore, and confirm the team number. Re-add vendordeps using compatible definitions. The official release notes require this import path for 2026 and Alpha 6 or earlier. [WPILib Alpha 8 release](https://github.com/wpilibsuite/allwpilib/releases/tag/v2027.0.0-alpha-8)
3. Keep the generated output as a reference. Bring the wrapper scripts, wrapper JAR and properties, settings, preferences, editor settings, and platform sections of the build onto the migration branch as one reviewed set. Preserve the repository's Git history. Review every importer source edit and look for duplicate entry points.
4. Restore custom behavior one block at a time. Check each plugin against Gradle 9 and Java 25. Resolve configuration first, then Java dependencies and processors, then native launch and deployment.
5. Compare the reconciled build with both inputs. For example, the importer changed a telemetry key and a test in this case study. The port kept the original key and assertion.

```powershell Compare the 2026 build with the generated output
git diff --no-index -- .\build.gradle ..\Robot-Alpha8-Import\build.gradle
git diff --no-index -- .\settings.gradle ..\Robot-Alpha8-Import\settings.gradle
git diff --no-index -- .\gradle\wrapper\gradle-wrapper.properties ..\Robot-Alpha8-Import\gradle\wrapper\gradle-wrapper.properties
```

In this comparison, `git diff --no-index` exits with status 1 when it finds differences. After reconciling, compare your branch against the saved 2026 commit with `git diff <baseline> -- build.gradle settings.gradle gradle .wpilib .vscode vendordeps`.

The complete case-study files are bundled for offline comparison. [2026 build.gradle](evidence/build-2026.gradle.txt) · [Alpha 8 build.gradle](evidence/build-alpha8.gradle.txt) · [Exact build, settings, wrapper and preferences diff](evidence/build-2026-to-alpha8.diff.txt)

## Wrapper, JDK, and plugin resolution {#toolchain}

| Item | 2026 example | Tested Alpha 8 port |
| --- | --- | --- |
| GradleRIO plugin | `edu.wpi.first.GradleRIO` `2026.2.1` | `org.wpilib.GradleRIO` `2027.0.0-alpha-8` |
| Gradle wrapper | 8.11 | 9.4.1 from the generated project |
| Java | Source and target 17 | Source and target 25 with the bundled Java 25 JDK |
| Project plugins | `java` | `java` and `application` plus compatible team plugins |
| Plugin lookup | 2026 WPILib home Maven repository | Alpha 8 install's Maven directory from generated `settings.gradle` |
| Team/preferences | 2026 `projectYear` and `project.frc` | Generated preferences and `project.wpilib` |

```groovy Alpha 8 plugins and Java source level
plugins {
    id "java"
    id "application"
    id "org.wpilib.GradleRIO" version "2027.0.0-alpha-8"
}

java {
    sourceCompatibility = JavaVersion.VERSION_25
    targetCompatibility = JavaVersion.VERSION_25
}
```

Check `gradlew --version` from the same shell or CI runner that will build the robot. The Gradle JVM and the Java source/target fields solve different problems. On the worked Windows installation the bundled JDK sits under `C:\Users\Public\wpilib\2027_alpha7\jdk`. The directory and `projectYear` retain the `2027_alpha7` label, while the resolved GradleRIO and WPILib artifacts are Alpha 8. Preserve the generated OS-aware lookup in `settings.gradle` and adapt your CI JDK and caches. Keep plugin repositories in `pluginManagement.repositories` and regular dependency repositories where your build resolves libraries. Adding a library's Maven URL in the wrong place often leaves resolution failures unchanged.

## Systemcore target and deployment {#systemcore-target}

| 2026 | 2027 Alpha 8 |
| --- | --- |
| `roborio(getTargetTypeClass('RoboRIO'))` | `systemcore(getTargetTypeClass('SystemCore'))` |
| `project.frc.getTeamNumber()` | `project.wpilib.getTeamNumber()` followed by `useDefaultSystemcoreHostName()` |
| `project.frc.getDebugOrDefault(false)` | `project.wpilib.getDebugOrDefault(false)` |
| `FRCJavaArtifact` and `artifacts.frcJava` | `WPILibJavaArtifact` and the declared artifact name, `artifacts.wpilibJava` here |
| Static deploy to `/home/lvuser/deploy` | Static deploy to `/home/systemcore/deploy` |
| `roborioDebug` / `roborioRelease` | `systemcoreDebug` / `systemcoreRelease` |
| `wpi.platforms.roborio` | `wpi.platforms.systemcore` |

```groovy Alpha 8 deployment target and static assets
deploy {
    targets {
        systemcore(getTargetTypeClass('SystemCore')) {
            team = project.wpilib.getTeamNumber()
            useDefaultSystemcoreHostName()
            debug = project.wpilib.getDebugOrDefault(false)

            artifacts {
                wpilibJava(getArtifactTypeClass('WPILibJavaArtifact')) {
                    debugJni = false
                }
                wpilibStaticFileDeploy(getArtifactTypeClass('FileTreeArtifact')) {
                    files = project.fileTree('src/main/deploy')
                    directory = '/home/systemcore/deploy'
                    deleteOldFiles = false
                }
            }
        }
    }
}
def deployArtifact = deploy.targets.systemcore.artifacts.wpilibJava
```

`deleteOldFiles = false` is the accepted project's static asset policy. If your 2026 build used `true`, decide explicitly whether to preserve that behavior in the correct destination directory. Inspect old deploy contents during the disabled hardware check, especially stale autonomous selections. Audit custom targets, host overrides, deploy filters, copy tasks, and on-robot paths independently from WPILib's classpath.

## Application wiring and archives {#application}

```groovy 2026 deploy wiring to retire
deployArtifact.jarTask = jar
wpi.java.configureExecutableTasks(jar)
wpi.java.configureTestTasks(test)
```
```groovy Alpha 8 Java application wiring
application.mainClass = "first.Main"
deployArtifact.configureApplication(application)
wpi.java.configureApplication(application)
wpi.java.configureTestTasks(test)
```

`deployArtifact.configureApplication` selects the main Java feature's ordinary JAR, runtime classpath, and configured main class. The installed artifact deploys the JAR and runtime libraries as separate classpath files. `wpi.java.configureApplication` configures the application's `run` task and simulation support. `configureTestTasks` prepares the test JVM and native libraries. Keep all three and set `application.mainClass` to the fully qualified class the importer expects.

Remove the old `GradleRIOPlugin.javaManifest(...)` and the `jar { from { configurations.runtimeClasspath ... zipTree(...) } }` block used for normal deployment. The application model already supplies the runtime libraries. Reapply team-owned resources such as source backups or build metadata to the intended artifact. A separately named `shadowJar` is useful when you also distribute a standalone archive. In this example Shadow 9.3.0 merges service files, retains the backup content, and adds its own manifest. Keep its output separate from the ordinary GradleRIO deployment JAR, and check your external archive consumers independently.

The installed Alpha 8 source builds deploy JVM arguments from the artifact's `jvmArgs` list and desktop arguments from the application/run configuration. Audit custom arguments at each entry point. Treat Java compiler options, test properties, desktop launch flags, and robot JVM flags as separate settings.

## Dependencies, vendor JSON, and JNI {#jni}

Place compatible definitions in `vendordeps/`, including the matching `CommandsV2.json` for this lifecycle. Check the Java and JNI coordinates, desktop OS and architecture, and Systemcore platform in the JSON. AprilTag and CameraServer were separate bundled definitions here, and Photon simulation needed CameraServer. Avoid declaring old and new variants of a vendor under different JSON filenames. Record exact resolved artifacts along with the version shown by each JSON.

```groovy Alpha 8 dependency configurations from the accepted build
dependencies {
    annotationProcessor wpi.java.deps.wpilibAnnotations()
    implementation wpi.java.deps.wpilib()
    implementation wpi.java.vendor.java()

    systemcoreDebug wpi.java.deps.wpilibJniDebug(wpi.platforms.systemcore)
    systemcoreDebug wpi.java.vendor.jniDebug(wpi.platforms.systemcore)
    systemcoreRelease wpi.java.deps.wpilibJniRelease(wpi.platforms.systemcore)
    systemcoreRelease wpi.java.vendor.jniRelease(wpi.platforms.systemcore)

    nativeDebug wpi.java.deps.wpilibJniDebug(wpi.platforms.desktop)
    nativeDebug wpi.java.vendor.jniDebug(wpi.platforms.desktop)
    simulationDebug wpi.sim.enableDebug()

    nativeRelease wpi.java.deps.wpilibJniRelease(wpi.platforms.desktop)
    nativeRelease wpi.java.vendor.jniRelease(wpi.platforms.desktop)
    simulationRelease wpi.sim.enableRelease()
}

wpi.java.runSimWithDebugJni = false
wpi.sim.addGui().defaultEnabled = true
wpi.sim.addDriverstation()
```

Desktop debug/release selection belongs to `wpi.java.runSimWithDebugJni`. Robot JNI selection belongs to `debugJni` on the Java deploy artifact. The accepted port selected release JNI because its matching AdvantageKit Windows debug archive was unavailable. Keep debug declarations from the generated template and select a native variant that is actually published. A Java dependency report establishes classpath resolution. Independently verify native extraction and real launch. For custom `JavaExec` probes that load hardware, follow the installed GradleRIO setup for extraction, `java.library.path`, the OS library search path, and JVM options. This port's Windows REV discovery required the native directory in `PATH` too.

## Recover team-specific customizations {#customizations}

| Customization | How to recover it | What to check |
| --- | --- | --- |
| Extra Maven repositories and dependencies | Restore only those still needed. Match vendor Java and native versions. Check test-only versus application dependencies. | `dependencies` and `dependencyInsight` in the affected configuration. |
| AdvantageKit `@AutoLog` | Keep both WPILib's processor and matching `akit-autolog`. Read the processor version from the same vendordep JSON as the runtime. | Compile a class using the generated type and check generated output once upstream compile errors are fixed. |
| Generated code and custom source sets | Reattach each generator and its output to the source set that consumes it. Distinguish IDE source visibility from task ordering. | Clean checkout and rebuild after deleting generated output through `clean`. Verify that incremental runs are stable. |
| JUnit and test options | Restore `useJUnitPlatform()`, test dependencies, extensions, properties, and any nonstandard test source set. Keep GradleRIO test configuration. | `test` executes actual tests and tests that touch HAL find their natives. |
| `replayWatch` and custom `JavaExec` tasks | Restore entry point and runtime classpath. Give hardware-touching tasks the native/JVM configuration they require. | Test replay against a compatible log and check where output is written. |
| Build provenance | Restore `gversion` and make compilation depend on its generated metadata task. Keep the existing metadata consumers. | Inspect generated `BuildConstants` and verify metadata in the log. |
| Spotless | Upgrade the plugin for the new toolchain. Restore the file scopes and formatting configuration. This robot made formatting opt-in and removed it from `compileJava`. | Run `spotlessCheck` separately. Check that builds leave sources alone apart from deliberate generated files. |
| Lombok / FreeFair | Check Java 25 support for the exact processor version. The original processor failed here and the team replaced its one generated getter with an explicit method. | Check the expected API after switching the plugin version or replacing generated code. |
| Deployment metadata and automation | Audit actions tied to `deploy`, project names, scripts, CI entry points, and archives. This example retired an event-branch auto-commit side effect. | Run a dry task graph and check staged file locations before any robot deployment. |
| JPMS and custom JVM flags | Start with the importer’s settings. Review any `module-info.java` and custom launch flags alongside vendor support. | Exercise `test`, `run`, and the distinct deployed launch configuration. |

```groovy Match the AdvantageKit processor to its runtime vendordep
def akit = new groovy.json.JsonSlurper()
    .parse(file('vendordeps/AdvantageKit.json'))

dependencies {
    annotationProcessor "org.littletonrobotics.akit:akit-autolog:${akit.version}"
}
```

## Diagnose in task order {#diagnose}

```powershell Check the build in layers
.\gradlew.bat --version
.\gradlew.bat help
.\gradlew.bat tasks --all
.\gradlew.bat dependencies --configuration runtimeClasspath
.\gradlew.bat dependencyInsight --dependency commandsv2-java --configuration runtimeClasspath
.\gradlew.bat dependencies --configuration systemcoreRelease
.\gradlew.bat compileJava
.\gradlew.bat test
.\gradlew.bat clean build
.\gradlew.bat run
```

On Linux or macOS use `./gradlew`. A failure during `help` points to configuration or plugin resolution. A failed Java resolution report points to repositories or artifacts. A successful `compileJava` followed by `UnsatisfiedLinkError` during `run` points to native loading or simulator initialization. Alpha 8 still registers `simulateJava` as a task that throws a migration error. Replace it with `run` in shell scripts, VS Code launch tasks, and CI.

Read the complete [2026 build](https://github.com/mpaulonis/RobotFull2027From2026/blob/0ca608882a9812e30d472bb3d67fc5360f59f7b8/build.gradle) and [accepted Alpha 8 build](https://github.com/mpaulonis/RobotFull2027From2026/blob/c197e29/build.gradle) alongside these excerpts. The installed `GradleRIO-2027.0.0-alpha-8-sources.jar` provides the exact behaviors of `WPIJavaExtension` and `WPILibJavaArtifact`.
