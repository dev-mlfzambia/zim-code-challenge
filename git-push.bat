@echo off
SET GIT="C:\Program Files\Git\cmd\git.exe"
%GIT% add .
%GIT% commit -m "add group loan detail view, group selector on bulk upload, fix loan entity nullable fields"
%GIT% push
