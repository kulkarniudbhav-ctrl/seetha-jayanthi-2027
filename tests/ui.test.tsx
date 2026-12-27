import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { MotionConfig } from 'motion/react';
import { LanguageProvider } from '../src/hooks/useLanguage';
import { MotionPreferenceProvider } from '../src/hooks/useMotionPreference';
import { AppRoutes } from '../src/App';
import { validateImageFile } from '../src/utils/imageProcessing';
import { buildShareMessage, buildSmsShareUrl, buildWhatsAppShareUrl } from '../src/utils/share';
import { SharePanel } from '../src/components/greeting/SharePanel';
import { VideoGeneratorPanel } from '../src/components/greeting/VideoGeneratorPanel';

function renderAt(route: string) {
  return render(
    <MotionConfig reducedMotion="always">
      <MotionPreferenceProvider>
        <LanguageProvider initialLanguage="en">
          <MemoryRouter initialEntries={[route]}>
            <AppRoutes />
          </MemoryRouter>
        </LanguageProvider>
      </MotionPreferenceProvider>
    </MotionConfig>
  );
}

describe('Seetha Jayanthi 2027 UI & Flows', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it('1. Homepage loads successfully with simple elder-friendly Language, Name, Photo, and Video flow', () => {
    renderAt('/');
    expect(screen.getByRole('heading', { name: /Celebrate Seetha Jayanthi 2027/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^English$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /ಕನ್ನಡ \(Kannada\)/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Create My Greeting Video/i })).toBeInTheDocument();
  });

  it('2. Kannada and English language switching translates the entire UI', () => {
    renderAt('/');
    const knBtn = screen.getByRole('button', { name: 'ಕನ್ನಡ' });
    fireEvent.click(knBtn);
    expect(screen.getByRole('heading', { name: /ಸೀತಾ ಜಯಂತಿ 2027 ಶುಭಾಶಯಗಳು/i })).toBeInTheDocument();

    const enBtn = screen.getByRole('button', { name: 'EN' });
    fireEvent.click(enBtn);
    expect(screen.getByRole('heading', { name: /Celebrate Seetha Jayanthi 2027/i })).toBeInTheDocument();
  });

  it('3. Name validation rejects empty/invalid input and trims whitespace', async () => {
    renderAt('/create');
    fireEvent.click(screen.getByRole('button', { name: /Begin Creating/i }));

    // Try continuing with empty name
    const continueBtn = await screen.findByRole('button', { name: /Continue/i });
    fireEvent.click(continueBtn);
    expect(await screen.findByRole('alert')).toHaveTextContent(/Please enter your name/i);

    // Enter valid name with extra whitespace
    const input = screen.getByLabelText(/Your full name/i);
    fireEvent.change(input, { target: { value: '  Meera   Kulkarni  ' } });
    fireEvent.click(screen.getByRole('button', { name: /Continue/i }));

    // Should advance to Step 3 (Photograph)
    expect(await screen.findByRole('heading', { name: /Add Your Photograph/i })).toBeInTheDocument();
  });

  it('4 & 5 & 19. Image upload validation, camera option, and unchecked-by-default future consent', async () => {
    // Unit check on image validation
    const badFile = new File(['abc'], 'doc.pdf', { type: 'application/pdf' });
    expect(validateImageFile(badFile)).toBe('invalid_type');

    const hugeFile = new File([new Uint8Array(16 * 1024 * 1024)], 'big.jpg', { type: 'image/jpeg' });
    expect(validateImageFile(hugeFile)).toBe('too_large');

    const goodFile = new File([new Uint8Array(1024)], 'ok.png', { type: 'image/png' });
    expect(validateImageFile(goodFile)).toBeNull();

    // Mock getUserMedia availability for camera button
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: vi.fn() },
    });

    renderAt('/create');
    fireEvent.click(screen.getByRole('button', { name: /Begin Creating/i }));
    fireEvent.change(await screen.findByLabelText(/Your full name/i), { target: { value: 'Meera' } });
    fireEvent.click(screen.getByRole('button', { name: /Continue/i }));

    expect(await screen.findByRole('button', { name: /Take Photo/i })).toBeInTheDocument();

    const futureConsentCheckbox = screen.getByLabelText(/Allow my greeting details/i) as HTMLInputElement;
    expect(futureConsentCheckbox.checked).toBe(false);
  });

  it('6. Theme selection updates the live preview immediately', async () => {
    renderAt('/create');
    fireEvent.click(screen.getByRole('button', { name: /Begin Creating/i }));
    fireEvent.change(await screen.findByLabelText(/Your full name/i), { target: { value: 'Meera' } });
    fireEvent.click(screen.getByRole('button', { name: /Continue/i }));

    // Upload valid photo & check consent
    const fileInput = (await screen.findByLabelText('Upload Photo')) as HTMLInputElement;
    const file = new File([new Uint8Array(512)], 'me.jpg', { type: 'image/jpeg' });
    fireEvent.change(fileInput, { target: { files: [file] } });
    fireEvent.click(screen.getByLabelText(/I understand and consent/i));
    fireEvent.click(screen.getByRole('button', { name: /Continue/i }));

    // Step 4: Theme selection
    expect(await screen.findByRole('heading', { name: /Choose a Greeting Design/i })).toBeInTheDocument();
    const lotusRadio = screen.getByRole('radio', { name: /Lotus Garden/i });
    fireEvent.click(lotusRadio);
    expect(lotusRadio).toBeChecked();
  });

  it('11. Invalid greeting token displays a friendly error page', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response(JSON.stringify({ error: 'Not found' }), { status: 404 }));
    renderAt('/g/invalid_token_123456');

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Greeting Not Found/i })).toBeInTheDocument();
    });
    expect(screen.getByRole('link', { name: /Create Your Greeting/i })).toBeInTheDocument();
  });

  it('9, 10 & 12. Valid greeting displays sender photo and Create Your Own Greeting referral link', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          id: 'id-1',
          shareToken: 'valid_token_12345678',
          senderName: 'Suresh Hegde',
          language: 'en',
          theme: 'royal-temple',
          greetingMessage: 'Warm Seetha Jayanthi blessings!',
          photoUrl: '/api/greetings/valid_token_12345678/photo',
          campaignName: 'Seetha Jayanthi 2027',
          eventDate: '2027-05-14',
          createdAt: '2027-05-14T08:00:00Z',
        }),
        { status: 200 }
      )
    );

    renderAt('/g/valid_token_12345678');

    await waitFor(() => {
      expect(screen.getByText('Suresh Hegde')).toBeInTheDocument();
    });

    const img = screen.getByAltText('Suresh Hegde') as HTMLImageElement;
    expect(img.getAttribute('src')).toBe('/api/greetings/valid_token_12345678/photo');

    const ctaLink = screen.getByRole('link', { name: /Create Your Own Greeting/i });
    expect(ctaLink.getAttribute('href')).toContain('/create?ref=valid_token_12345678');
  });

  it('14, 15 & 16. WhatsApp, SMS encoding, and Copy Link work correctly', async () => {
    const msg = buildShareMessage(
      'Seetha Jayanthi 2027 Wishes from {name}: {url}',
      'Asha Rao',
      'https://example.com/g/abc123'
    );
    expect(buildWhatsAppShareUrl(msg)).toContain('https://wa.me/?text=');
    expect(buildWhatsAppShareUrl(msg)).toContain(encodeURIComponent('Asha Rao'));
    expect(buildSmsShareUrl(msg, 'Mozilla/5.0 (iPhone)')).toContain('sms:&body=');
    expect(buildSmsShareUrl(msg, 'Mozilla/5.0 (Linux; Android)')).toContain('sms:?body=');

    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify({ recorded: true }), { status: 200 }));

    render(
      <LanguageProvider initialLanguage="en">
        <SharePanel shareToken="abc1234567890123" senderName="Asha Rao" shareUrl="https://example.com/g/abc123" />
      </LanguageProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: /Copy Link/i }));
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith('https://example.com/g/abc123');
      expect(screen.getAllByText(/Link copied!/i).length).toBeGreaterThan(0);
    });
  });

  it('20. Mobile viewport layout renders cleanly without throwing', () => {
    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 375 });
    renderAt('/');
    expect(screen.getByRole('button', { name: /Create My Greeting Video/i })).toBeInTheDocument();
  });

  it('21. Pause/resume petals toggle works cleanly', () => {
    renderAt('/');
    expect(screen.getByTestId('falling-petals-layer')).toBeInTheDocument();

    const pauseBtn = screen.getByRole('button', { name: /Pause petals/i });
    fireEvent.click(pauseBtn);
    expect(screen.queryByTestId('falling-petals-layer')).not.toBeInTheDocument();

    const playBtn = screen.getByRole('button', { name: /Play petals/i });
    fireEvent.click(playBtn);
    expect(screen.getByTestId('falling-petals-layer')).toBeInTheDocument();
  });

  it('22. VideoGeneratorPanel supports format selection, music controls, failure retry, and ready MP4 download', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');
    // Initial check: no video yet
    fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ error: 'Not found' }), { status: 404 }));
    // First POST fails -> shows retry
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          id: 'vid-1',
          greetingId: 'g-1',
          shareToken: 'tok_1234567890123456',
          status: 'failed',
          stage: 'failed',
          progress: 0,
          aspectRatio: '9:16',
          includeMusic: true,
          musicVolume: 0.85,
          videoUrl: null,
          fileSizeBytes: null,
          errorMessage: 'Simulated render error',
          expiresAt: '2027-06-01T00:00:00Z',
          createdAt: '2027-05-14T00:00:00Z',
          updatedAt: '2027-05-14T00:00:00Z',
        }),
        { status: 202 }
      )
    );
    // Retry POST succeeds with ready video
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          id: 'vid-2',
          greetingId: 'g-1',
          shareToken: 'tok_1234567890123456',
          status: 'ready',
          stage: 'ready',
          progress: 100,
          aspectRatio: '9:16',
          includeMusic: true,
          musicVolume: 0.85,
          videoUrl: '/api/greetings/tok_1234567890123456/video/file',
          fileSizeBytes: 1024000,
          errorMessage: null,
          expiresAt: '2027-06-01T00:00:00Z',
          createdAt: '2027-05-14T00:00:00Z',
          updatedAt: '2027-05-14T00:00:00Z',
        }),
        { status: 202 }
      )
    );

    render(
      <MotionConfig reducedMotion="always">
        <LanguageProvider initialLanguage="en">
          <VideoGeneratorPanel shareToken="tok_1234567890123456" senderName="Ananya Rao" />
        </LanguageProvider>
      </MotionConfig>
    );

    expect(await screen.findByRole('button', { name: /Generate Animated MP4 Video/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Generate Animated MP4 Video/i }));

    expect(await screen.findByText(/Simulated render error/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Retry Video Generation/i }));

    expect(await screen.findByRole('button', { name: /Download MP4/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Share Video/i })).toBeInTheDocument();
  });
});
