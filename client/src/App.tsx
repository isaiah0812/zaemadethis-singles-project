import { useEffect, useState } from 'react';
import './App.css'
import DownloadButton from './components/downloadButton';
import TimeSeeker from './components/timeSeeker';
import VolumeSlider from './components/volumeSlider';
import PaymentModal from './components/payment';
import Button from './components/button';
import { Info } from './components/icons';

interface AudioFormat {
  key: string;
  title: string;
  bitrates: boolean;
}

interface BitRate {
  key: string;
  title: string;
  value: number;
}

function App() {
  const [ song, setSong ] = useState<HTMLAudioElement | null>(null);
  const [ payment, togglePayment ] = useState<boolean>(false);
  const [ download, toggleDownloadPrompt ] = useState<boolean>(false);
  const [ instructions, toggleInstructions ] = useState<boolean>(false);
  const [ downloadId, setDownloadId ] = useState<string>('');
  const [ selectedFormat, setSelectedFormat ] = useState<AudioFormat | undefined>(undefined);
  const [ selectedBitRate, setSelecetedBitRate ] = useState<BitRate | undefined>(undefined);
  const [ isDownloading, toggleDownloading ] = useState<boolean>(false);

  const tokenStorageName = 'token';
  const audioFormats: AudioFormat[] = [
    {
      key: 'mp3',
      title: 'MP3 - Smallest File Size',
      bitrates: true
    },
    {
      key: 'flac',
      title: 'FLAC - Lossless Audio; Best for Listening on Windows/Linux Computer or Android Phone',
      bitrates: false
    },
    {
      key: 'alac',
      title: 'ALAC - Lossless Audio; Best for Listening on Apple Devices (Macbooks, iPhones, iMac, etc.)',
      bitrates: false
    }
  ];

  const bitRates: BitRate[] = [
    {
      key: 'low',
      title: '160kbps - Lowest Quality, Smallest File Size',
      value: 160
    },
    {
      key: 'normal',
      title: '192kbps - Normal Quality, Smaller File Size',
      value: 192
    },
    {
      key: 'good',
      title: '256kbps - Good Quality, Larger File Size, Same as this website\'s streaming',
      value: 256
    },
    {
      key: 'great',
      title: '320kbps - Great Quality, Largest File Size That Is Not Lossy',
      value: 320
    }
  ];

  const openPayment = () => togglePayment(true);
  const closePayment = () => togglePayment(false);
  const downloadSong = () => {
    toggleDownloading(true);
    if (!selectedFormat || (selectedFormat.bitrates && !selectedBitRate)) {
      console.error('No Format selected.');
      toggleDownloading(false);
      return;
    }

    const headers = new Headers();
    headers.append('Authorization', `Bearer ${window.sessionStorage.getItem(tokenStorageName)}`);
    
    fetch(`http://localhost:8080/audio/${downloadId}/download?format=${selectedFormat.key}${selectedFormat?.bitrates ? `&bitRate=${selectedBitRate!.value}` : ''}`, { headers })
      .then(res => res.blob())
      .then(blob => {
        toggleDownloadPrompt(false);
        const file = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = file;
        link.download = 'audio';
        document.body.appendChild(link);
        link.click();

        link.remove();
        window.URL.revokeObjectURL(file);
        toggleInstructions(true);
        toggleDownloading(false);
      })
      .catch(e => {
        console.error(e)
        toggleDownloading(false);
      });
  }

  const handleCloseDownloadModal = (event: any) => {
    event.preventDefault();
    if (event.target === event.currentTarget) {

      toggleDownloadPrompt(false);
    }
  };

  const handleOpenInstructionModal = () => {
    toggleInstructions(true);
  }

  const handleCloseInstructionModal = (event: any) => {
    event.preventDefault();
    if (event.target === event.currentTarget) {

      toggleInstructions(false);
    }
  };

  useEffect(() => {
    fetch('http://localhost:8080/audio/stream')
      .then((response) => response.blob())
      .then(b => {
        const audio = new Audio();
        audio.src = URL.createObjectURL(b)
        audio.load()

        setSong(audio);

        const params = new URLSearchParams(window.location.search);
        if (params.has('session_id') && params.has('song_id')) {
          fetch(`http://localhost:8080/payments/verify-payment/${params.get('session_id')}?song_id=${params.get('song_id')}`)
            .then(async (res) => {
              const message = await res.text();
              if (!res.ok) {
                console.error('Error on verification:', message);
                return;
              }

              toggleDownloadPrompt(true);
              setDownloadId(params.get('song_id') ?? '');
              window.sessionStorage.setItem(tokenStorageName, message);
            });
            
          // TODO: change this to the title of the streamer
          history.replaceState({ page: 1 }, 'client', window.location.pathname);
        }
      })
      .catch(err => console.error(err));
  }, []);
  
  return (
    <>
      <button id="info-button" onClick={handleOpenInstructionModal}>
        <Info size="1.5rem" />
      </button>
      {song ? 
        <div id="player">
          <TimeSeeker song={song} />
          <div id="second-row">
            <VolumeSlider song={song} />
            <DownloadButton onClick={openPayment} />
          </div>
        </div>
      : 'No Audio'}
      {payment && <PaymentModal close={closePayment} />}
      {download && (
        <div className="modal-overlay" onClick={handleCloseDownloadModal}>
          <div className="modal">
            <h3>Select Your Download Format</h3>
            <select onChange={(e) => {
              if (e.target.value) {
                setSelectedFormat(JSON.parse(e.target.value));
              } else {
                setSelectedFormat(undefined);
              }
            }}>
              <option value="">Select One...</option>
              {...audioFormats.map(format =>
                <option key={format.key} value={JSON.stringify(format)}>{format.title}</option>
              )}
            </select>
            {selectedFormat && selectedFormat.key === 'mp3' && (
              <>
                <h3>Select Your Bit Rate</h3>
                <select onChange={(e) => {
                  if (e.target.value) {
                    setSelecetedBitRate(JSON.parse(e.target.value));
                  } else {
                    setSelecetedBitRate(undefined);
                  }
                }}>
                  <option value="">Select One...</option>
                  {...bitRates.map(rate =>
                    <option key={rate.key} value={JSON.stringify(rate)}>{rate.title}</option>
                  )}
                </select>
              </>
            )}
            <div className="button-group">
              <Button onClick={() => toggleDownloadPrompt(false)}>CANCEL</Button>
              <Button
                onClick={downloadSong}
                confirm
                disabled={selectedFormat === undefined || (selectedFormat.bitrates && selectedBitRate === undefined) || isDownloading}
                loading={isDownloading}
              >
                DOWNLOAD
              </Button>
            </div>
          </div>
        </div>
      )}
      {instructions && (
        <div className="modal-overlay" onClick={handleCloseInstructionModal}>
          <div className="modal">
            Instructions will go here! Click outside of the modal to close.
          </div>
        </div>
      )}
    </>
  )
}

export default App
