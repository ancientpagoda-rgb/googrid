Compatibility run: GooWatcher.ocx and GooSpeciesEditor.exe under Wine
====================================================================

Date: 2026-12-09
Environment: Wine 11.23, clean WINEPREFIX
(/home/jpm/.hermes/cache/scratch/wine-googrid), payload copied to C:\GooGrid,
DISPLAY :0. The user explicitly authorized a controlled compatibility run.

No credentials were entered or guessed. The recovered payload files were not
modified during the run.

------------------------------------------------------------------
1. OCX registration
------------------------------------------------------------------

Command:

  wine regsvr32 /s 'C:\GooGrid\ActiveX\GooWatcher.ocx'

Result:

  regsvr32: Successfully registered DLL
  'C:\GooGrid\ActiveX\GooWatcher.ocx'

Registry values written:

- CLSID {73FDE880-98FF-4CA6-8850-B1B029D33624}
    (Default)  GooWatcher Control
    ProgID     GOOWATCHER.GooWatcherCtrl.1
    InprocServer32  C:\GooGrid\ActiveX\GOOW~VC1.OCX
    ThreadingModel  Apartment
    Version    1.0
    ImplementedCategories
      {7DD95801-9882-11CF-9FA9-00AA006C42C4}
      {7DD95802-9882-11CF-9FA9-00AA006C42C4}

- TypeLib {D2B3D657-9D5F-4A19-9F15-9DF7B964C624} 1.0
    (Default)  GooWatcher ActiveX Control module
    win32      C:\GooGrid\ActiveX\GooWatcher.ocx
    FLAGS      10
    HELPDIR    C:\GooGrid\ActiveX

This confirms the earlier static inference and corrects it:

- 73FDE880-98FF-4CA6-8850-B1B029D33624 is the control CLSID.
- D2B3D657-9D5F-4A19-9F15-9DF7B964C624 is the type-library GUID.
- 57D6B3D2-9D5F-4A19-9F15-9DF7B964C624 (seen in the OCX data) is the same
  TypeLib GUID in little-endian storage order, not a second coclass.
- 7DD95801/7DD95802 are implemented categories registered by the OCX; they
  are not separately registered Interface keys in this prefix.

------------------------------------------------------------------
2. Editor launch and login gate
------------------------------------------------------------------

Command:

  wine 'C:\GooGrid\Program_Files\GooSpeciesEditor.exe'

Observed:

- Window: "GooGrid Species Editor v2.0.31 - Not logged in".
- Status text: "Local test species (editable, but unable to leave this
  computer)".
- A "Log in" control is present.
- The login dialog contains:
    Create new account
    Existing users
    Username: ____
    Password: ____
    [ ] Remember my password
    OK
- Pressing Ctrl+O produced:
    "The server is not responding! Make sure your firewall
     allows traffic on port 4009."

The Editor is therefore network/login-gated for opening, exporting, or
leaving the local test species. It launched and loaded a local species, but
file operations require the GooGrid server on TCP port 4009.

------------------------------------------------------------------
3. File integrity
------------------------------------------------------------------

No files under payload/ were modified during the run. Recorded hashes:

  109ec7a321bca41fb093490e05a33824a75b3aed834bce1370416c77eb123156
    payload/Species_Files/install-localTest.dat
  eab1fda0dfe4f841ce0d7f8129050e5c8cb4e944fabc86d694146b9b0fc4c445
    payload/Species_Files/install-GooZoo.dat
  c7b1b4505c1fd08f6feca71f91c511ffabb472e1b8e1d0fbb61cf63721562a69
    payload/Example_Files/CustomCritterDrawings/size1-ray-Antoid.guc

------------------------------------------------------------------
4. What this establishes, and what it does not
------------------------------------------------------------------

Establishes:
- The OCX is registrable under Wine and exposes the expected CLSID, ProgID,
  and version 1.0 type library.
- GooSpeciesEditor v2.0.31 launches under Wine and loads a local test
  species.
- The app requires login/network access (port 4009) for export/leave/open
  operations.

Does not establish:
- The .dat/.guc parser behavior, export output, or simulation behavior.
  Those still require a valid account/server or static analysis.
- Any format field was read or written by the original binaries.

------------------------------------------------------------------
5. Next steps
------------------------------------------------------------------

- If a GooGrid test account is available, provide credentials through a
  secure channel/vault (not chat) to retry login and capture round-trip
  export/import behavior.
- Alternatively, emulate a local server on port 4009 if the protocol can be
  derived from the binary; that is a later task.
- Continue static decoding of the .dat metadata prefix and payload in the
  meantime.