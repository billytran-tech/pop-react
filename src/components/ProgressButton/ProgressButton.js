import loadingImage from "../../assets/img/loading_wheel.gif";
import confirmedImage from "../../assets/img/black_check.webp";
import "./progressbutton.css";

export default function ProgressButton({ caption, loading, confirmed, handleClick }) {
    return (
        <>
            {loading ? (
                <button className="progress-button">
                    <img src={loadingImage} alt="loading" width={30} height={30} />
                </button>
            ) : confirmed ? (
                <button className="progress-button">
                    <img src={confirmedImage} alt="confirmed" width={30} height={30} className="confirmed-image" />
                </button>
            ) : (
                <button className="progress-button" onClick={handleClick}>
                    {caption}
                </button>
            )}
        </>
    );
}
