; ====== 蓝剪贴板 NSIS 自定义安装脚本 ======

; 安装完成后：写入开机自启注册表
!macro customInstall
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "BlueClip" "$INSTDIR\BlueClip.exe"
!macroend

; 卸载前：清理注册表
!macro customUnInit
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "BlueClip"
!macroend

; 卸载后：询问是否删除用户数据
!macro customUnInstall
  MessageBox MB_YESNO|MB_ICONQUESTION "是否同时删除所有剪贴板历史数据和设置？$\n$\n(数据路径: $APPDATA\BlueClipData)" IDNO SkipDataDelete
  RMDir /r "$APPDATA\BlueClipData"
  SkipDataDelete:
!macroend
