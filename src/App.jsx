import React, { useState, useEffect } from 'react';
import { calculateStockOptionTax } from './utils/taxCalculator';

const App = () => {
  const [inputs, setInputs] = useState({
    quantity: 1000,
    exercisePrice: 10000,
    marketPriceAtExercise: 50000,
    salePrice: 70000,
    annualSalary: 60000000,
    isVenture: true,
    ventureExemptionUsed: 0,
  });

  const [results, setResults] = useState(null);

  useEffect(() => {
    const calculated = calculateStockOptionTax(inputs);
    setResults(calculated);
  }, [inputs]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setInputs((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : Number(value),
    }));
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('ko-KR', {
      style: 'currency',
      currency: 'KRW',
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div className="container">
      <header className="title-section animate-fade-in">
        <h1>스톡옵션 세금 계산기</h1>
        <p>행사부터 매도까지, 내 주머니에 들어오는 진짜 수익을 확인하세요</p>
      </header>

      <div className="grid-layout">
        {/* Input Section */}
        <div className="glass-card animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <h2 style={{ marginBottom: '1.5rem' }}>옵션 정보 입력</h2>
          
          <div className="input-group">
            <label>보유 수량 (주)</label>
            <input 
              type="number" 
              name="quantity" 
              value={inputs.quantity} 
              onChange={handleInputChange} 
            />
          </div>

          <div className="input-group">
            <label>행사 가격 (₩)</label>
            <input 
              type="number" 
              name="exercisePrice" 
              value={inputs.exercisePrice} 
              onChange={handleInputChange} 
            />
          </div>

          <div className="input-group">
            <label>행사 당시 시가 (₩)</label>
            <input 
              type="number" 
              name="marketPriceAtExercise" 
              value={inputs.marketPriceAtExercise} 
              onChange={handleInputChange} 
            />
          </div>

          <div className="input-group">
            <label>예상 매도 가격 (₩)</label>
            <input 
              type="number" 
              name="salePrice" 
              value={inputs.salePrice} 
              onChange={handleInputChange} 
            />
          </div>

          <div className="input-group">
            <label>본인 연봉 (₩, 행사 시점 기준)</label>
            <input 
              type="number" 
              name="annualSalary" 
              value={inputs.annualSalary} 
              onChange={handleInputChange} 
            />
          </div>

          <div className="toggle-group" onClick={() => setInputs(p => ({...p, isVenture: !p.isVenture}))}>
            <input 
              type="checkbox" 
              name="isVenture" 
              checked={inputs.isVenture} 
              onChange={handleInputChange}
              style={{ width: '1.2rem', height: '1.2rem', cursor: 'pointer' }}
            />
            <label style={{ cursor: 'pointer', color: 'white' }}>벤처기업 특례 적용</label>
          </div>
          
          {inputs.isVenture && (
            <div className="input-group" style={{ marginTop: '1rem' }}>
              <label>기사용한 벤처 비과세 금액 (₩)</label>
              <input 
                type="number" 
                name="ventureExemptionUsed" 
                value={inputs.ventureExemptionUsed} 
                onChange={handleInputChange} 
              />
            </div>
          )}
        </div>

        {/* Result Section */}
        {results && (
          <div className="glass-card animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <h2 style={{ marginBottom: '1.5rem' }}>세금 계산 결과</h2>
            
            <div style={{ marginBottom: '2rem' }}>
              <h3 className="highlight" style={{ fontSize: '1rem', marginBottom: '0.5rem' }}>1. 행사 단계 (취득)</h3>
              <div className="stat-item">
                <span className="stat-label">행사 차익</span>
                <span className="stat-value">{formatCurrency(results.exercise.totalProfit)}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">비과세 적용액</span>
                <span className="stat-value profit">-{formatCurrency(results.exercise.exemptAmount)}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">소득세 + 지방세</span>
                <span className="stat-value tax">{formatCurrency(results.exercise.totalTax)}</span>
              </div>
            </div>

            <div style={{ marginBottom: '2rem' }}>
              <h3 className="highlight" style={{ fontSize: '1rem', marginBottom: '0.5rem' }}>2. 매도 단계 (처분)</h3>
              <div className="stat-item">
                <span className="stat-label">매도 차익</span>
                <span className="stat-value">{formatCurrency(results.sale.totalProfit)}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">양도소득세 + 거래세</span>
                <span className="stat-value tax">{formatCurrency(results.sale.totalTax)}</span>
              </div>
            </div>

            <div style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '2px solid var(--border)' }}>
              <h3 style={{ marginBottom: '1rem' }}>최종 리포트</h3>
              <div className="stat-item">
                <span className="stat-label">총 투자 금액</span>
                <span className="stat-value">{formatCurrency(results.summary.totalInvested)}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">총 세금 합계</span>
                <span className="stat-value tax">{formatCurrency(results.summary.totalTax)}</span>
              </div>
              <div className="stat-item" style={{ marginTop: '0.5rem' }}>
                <span className="stat-label" style={{ fontSize: '1.2rem', fontWeight: '800' }}>최종 순수익</span>
                <span className="stat-value profit" style={{ fontSize: '1.5rem' }}>{formatCurrency(results.summary.totalNetProfit)}</span>
              </div>
            </div>
            
            <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              💡 벤처기업 비과세 혜택으로 <b>{formatCurrency(results.exercise.exemptAmount)}</b>이 과세 대상에서 제외되었습니다.
            </div>
          </div>
        )}
      </div>

      <footer style={{ marginTop: '4rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
        <p>© 2024 Stock Option Tax Calculator. All rights reserved.</p>
        <p style={{ marginTop: '0.5rem' }}>이 계산기는 참고용이며 실제 세액과 차이가 있을 수 있습니다.</p>
      </footer>
    </div>
  );
};

export default App;
