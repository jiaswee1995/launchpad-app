import {useNavigate, useSearchParams} from 'react-router-dom';
import {LeftOutlined} from '@ant-design/icons';
import './index.css';

const Game = () => {
    const [params] = useSearchParams();
    const navigate = useNavigate();

    const path = params.get('path');           // 内部游戏路径
    const external = params.get('external');   // 外部游戏链接
    const gameUrl = external || path;          // 最终加载地址

    return (
        <div className="full-game-wrapper">
            <div className="back-btn-container">
                <button className="back-btn" onClick={() => navigate("/")}>
                    <LeftOutlined/>
                </button>
            </div>

            {gameUrl ? (
                <iframe
                    src={gameUrl}
                    title="Game"
                    className="full-game-iframe"
                    allow="fullscreen"
                />
            ) : (
                <div className="error">无法加载游戏</div>
            )}
        </div>
    );
};

export default Game;
