-- Complete bearer-token download retirement by removing the obsolete token scan trigger function.
drop function if exists enforce_document_download_token_scan_state();
