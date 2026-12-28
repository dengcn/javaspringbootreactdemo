# Sets JAVA_HOME and prepends JDK + Maven to PATH for this session.
# Dot-source this file: . .\set-env.ps1

$env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-21.0.13.10002-hotspot"
$env:M2_HOME = "C:\cs\tools\apache-maven-3.9.9"
$env:Path = "$env:JAVA_HOME\bin;$env:M2_HOME\bin;$env:Path"

Write-Host "JAVA_HOME = $env:JAVA_HOME"
Write-Host "M2_HOME   = $env:M2_HOME"
java -version
mvn -version
