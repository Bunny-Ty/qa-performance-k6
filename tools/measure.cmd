@echo off
for /l %%i in (1,1,24) do (
  time /t
  docker stats --no-stream --format "{{.Name}} CPU={{.CPUPerc}} MEM={{.MemUsage}}"
  timeout /t 28 /nobreak >nul
)