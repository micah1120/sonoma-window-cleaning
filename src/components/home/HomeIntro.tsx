type HomeIntroProps = {
  onDone: () => void
}

/** Full-screen intro. Logo sharpens for 3s, overlay fades after 5s. */
export function HomeIntro({ onDone }: HomeIntroProps) {
  return (
    <div
      className="home-intro"
      aria-hidden
      onAnimationEnd={(event) => {
        if (event.target !== event.currentTarget) return
        if (event.animationName !== 'home-intro-fade') return
        onDone()
      }}
    >
      <img
        src="/images/sonoma-logo-light.png"
        alt=""
        className="home-intro-logo"
      />
    </div>
  )
}
