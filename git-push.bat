@echo off
SET GIT="C:\Program Files\Git\cmd\git.exe"

%GIT% init
%GIT% config user.email "dev@microloan.co.zw"
%GIT% config user.name "MicroLoan Dev"
%GIT% add .
%GIT% commit -m "initial commit"
%GIT% remote add origin https://github.com/dev-mlfzambia/zim-code-challenge.git
%GIT% branch -M main
%GIT% push -u origin main
