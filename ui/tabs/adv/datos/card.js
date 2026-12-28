async function dataAction(kind){const api=P().api();if(!api){P().toast(T("dt_export_ok"));return}
  if(kind==="export"){const r=await P().call("export_backup");if(!r||r.cancelled)return;P().toast(r.ok?T("dt_export_ok"):r.error==="nodata"?T("dt_export_nodata"):T("dt_export_fail"))}
  if(kind==="import")P().confirmBox(T("dt_import_q"),async()=>{const r=await P().call("import_backup");if(!r||r.cancelled)return;
    if(r.ok){P().S().config=r.config;P().applyAll();P().toast(T("dt_import_ok"));load();loadPriv()}
    else P().toast(r.error==="corrupt"?T("dt_import_corrupt"):r.error==="notbackup"||r.error==="notzip"?T("dt_import_bad"):T("dt_import_fail"))});
  if(kind==="report"){const t=await P().call("diagnostics");try{await navigator.clipboard.writeText(t||"");P().toast(T("dt_report_ok"))}catch(e){P().toast(T("sh_copy_fail"))}}
  if(kind==="folder")P().call("open_logs_folder")}

