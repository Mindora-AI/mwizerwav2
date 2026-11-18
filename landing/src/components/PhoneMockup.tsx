/** CSS phone mockup — calm journal + check-in interface */

export function PhoneMockup() {
  return (
    <div className="phone-stage" aria-hidden="true">
      <div className="phone">
        <div className="phone-screen">
          <div className="phone-status">
            <span>9:41</span>
            <span>Mwizerwa</span>
          </div>
          <div className="phone-body">
            <div className="phone-chip">Offline ready</div>
            <div className="phone-greeting">Good afternoon.</div>
            <div className="phone-panel">
              <div className="phone-panel-label">How are you feeling?</div>
              <div className="phone-moods">
                <div className="phone-mood">
                  <strong>😊</strong>
                  Calm
                </div>
                <div className="phone-mood">
                  <strong>😐</strong>
                  Steady
                </div>
                <div className="phone-mood">
                  <strong>😔</strong>
                  Heavy
                </div>
              </div>
            </div>
            <div className="phone-bubble">Today felt quieter than I expected.</div>
            <div className="phone-reply">
              Thank you for sharing that. Would a short breathing exercise help right now?
            </div>
            <div className="phone-composer">
              <span>What is on your mind?</span>
              <div className="phone-send" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
