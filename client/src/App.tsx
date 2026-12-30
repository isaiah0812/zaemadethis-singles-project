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
  info: string;
}

interface BitRate {
  key: string;
  title: string;
  value: number;
  info: string;
}

function App() {
  const [ song, setSong ] = useState<HTMLAudioElement | null>(null);
  const [ payment, togglePayment ] = useState<boolean>(false);
  const [ download, toggleDownloadPrompt ] = useState<boolean>(false);
  const [ instructions, toggleInstructions ] = useState<boolean>(false);
  const [ downloadId, setDownloadId ] = useState<string>('');
  const [ selectedFormat, setSelectedFormat ] = useState<AudioFormat | undefined>(undefined);
  const [ selectedBitRate, setSelectedBitRate ] = useState<BitRate | undefined>(undefined);
  const [ isDownloading, toggleDownloading ] = useState<boolean>(false);

  const tokenStorageName = 'token';
  const audioFormats: AudioFormat[] = [
    {
      key: 'mp3',
      title: 'MP3 - Smallest File Size',
      info: 'Smallest file size; Best for listening anywhere',
      bitrates: true
    },
    {
      key: 'flac',
      title: 'FLAC - Lossless Audio',
      info: 'Lossless audio; Best for listening on Windows/Linux computers or Android phones',
      bitrates: false
    },
    {
      key: 'alac',
      title: 'ALAC - Lossless Audio (Apple)',
      info: 'Lossless audio; Best for listening on Apple devices (Macbooks, iPhones, iMac, etc.)',
      bitrates: false
    }
  ];

  const bitRates: BitRate[] = [
    {
      key: 'low',
      title: '160kbps',
      info: 'Lowest quality, smallest file size; For those who download a lot of music.',
      value: 160
    },
    {
      key: 'normal',
      title: '192kbps',
      info: 'Normal quality, smaller file size; For those who don\'t care about quality that much.',
      value: 192
    },
    {
      key: 'good',
      title: '256kbps',
      info: 'Good quality, larger file size; Same streaming quality as this website\'s audio player.',
      value: 256
    },
    {
      key: 'great',
      title: '320kbps',
      info: 'Great quality, largest file size that is not lossy; For those that want near lossless quality that will always play anywhere.',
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

  const handleFormatSelection = (event: React.ChangeEvent<HTMLInputElement>) => setSelectedFormat(JSON.parse(event.target.value));
  const handleBitRateSelection = (event: React.ChangeEvent<HTMLInputElement>) => setSelectedBitRate(JSON.parse(event.target.value));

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
      <button id="info-button" className="info" onClick={handleOpenInstructionModal}>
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
        <div className="modal-overlay">
          <div className="modal">
            <fieldset>
              <legend>Select Your Download Format</legend>
              {...audioFormats.map(format => 
                <label className="label">
                  <input type="radio" name="format" value={JSON.stringify(format)} onChange={handleFormatSelection} />
                  {format.title}
                  <button id={`${format.key}-info-button`} className="info" onClick={() => {
                    const tooltipId = `${format.key}-tooltip`;
                    let tooltip: HTMLElement | null;
                    if (tooltip = document.getElementById(tooltipId)) {
                      tooltip.remove();
                    } else {
                      const tooltipButton = document.getElementById(`${format.key}-info-button`);
                      tooltip = document.createElement('div');
                      tooltip.id = tooltipId;
                      tooltip.classList.add('tooltip');
                      tooltip.textContent = format.info;
                      tooltipButton?.appendChild(tooltip);
                    }
                  }}>
                    <Info size="1rem" />
                  </button>
                </label>
              )}
            </fieldset>
            {selectedFormat && selectedFormat.key === 'mp3' && (
              <fieldset>
                <legend>Select Your Bit Rate</legend>
                {...bitRates.map(rate => 
                  <label className="label">
                    <input type="radio" name="bit-rate" value={JSON.stringify(rate)} onChange={handleBitRateSelection} />
                    {rate.title}
                    <button id={`${rate.key}-rate-info-button`} className="info" onClick={() => {
                      const tooltipId = `${rate.key}-rate-tooltip`;
                      let tooltip: HTMLElement | null;
                      if (tooltip = document.getElementById(tooltipId)) {
                        tooltip.remove();
                      } else {
                        const tooltipButton = document.getElementById(`${rate.key}-rate-info-button`);
                        tooltip = document.createElement('div');
                        tooltip.id = tooltipId;
                        tooltip.classList.add('tooltip');
                        tooltip.textContent = rate.info;
                        tooltipButton?.appendChild(tooltip);
                      }
                    }}>
                      <Info size="1rem" />
                    </button>
                  </label>
                )}
              </fieldset>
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
        <div className="modal-overlay">
          <div className="modal">
            Instructions will go here! Click outside of the modal to close.
          </div>
        </div>
      )}
    </>
  )
}

export default App
